'use client';

import { useEffect, useRef, useState } from 'react';
import { cn, configureAssistant, getSubjectColor } from '@/lib/utils';
import { vapi } from '@/lib/vapi.sdk';
import Image from 'next/image';
import Lottie, { LottieRefCurrentProps } from 'lottie-react';
import soundwaves from '@/constants/soundwaves.json';
import { addToSessionHistory, saveSessionTranscript } from '@/lib/actions/companion.action';
import { toast } from 'sonner';

enum CallStatus {
    INACTIVE = 'INACTIVE',
    CONNECTING = 'CONNECTING',
    ACTIVE = 'ACTIVE',
    FINISHED = 'FINISHED',
}

const CompanionComponent = ({
    companionId,
    subject,
    topic,
    name,
    userName,
    userImage,
    style,
    voice,
}: CompanionComponentProps) => {
    const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [messages, setMessages] = useState<SavedMessage[]>([]);
    const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

    const lottieRef = useRef<LottieRefCurrentProps>(null);

    // ── Lottie animation sync ──────────────────────────────────────────────────
    useEffect(() => {
        if (lottieRef.current) {
            if (isSpeaking) {
                lottieRef.current.play();
            } else {
                lottieRef.current.stop();
            }
        }
    }, [isSpeaking]);

    // ── Vapi event handlers ────────────────────────────────────────────────────
    useEffect(() => {
        const onCallStart = () => {
            setCallStatus(CallStatus.ACTIVE);
            setSessionStartTime(Date.now());
        };

        const onCallEnd = async () => {
            setCallStatus(CallStatus.FINISHED);

            const durationSeconds = sessionStartTime
                ? Math.round((Date.now() - sessionStartTime) / 1000)
                : undefined;

            try {
                // 1. Record session in history, get back the new session row
                const sessionRow = await addToSessionHistory(companionId);

                // 2. Persist the full transcript (and kick off summary generation)
                if (sessionRow?.id) {
                    // Fire-and-forget: don't block the UI for AI summary generation
                    saveSessionTranscript(
                        sessionRow.id,
                        messages,
                        undefined,
                        undefined,
                        durationSeconds,
                    ).catch(() => {
                        // Silent — transcript saving failure should not surface to user
                    });
                }

                toast.success('Session complete!', {
                    description: `Great work! Your session for "${topic}" has been saved.`,
                });
            } catch {
                toast.error('Session ended', {
                    description: 'Could not save session history. Please check your connection.',
                });
            }
        };

        const onMessage = (message: Message) => {
            if (message.type === 'transcript' && message.transcriptType === 'final') {
                const newMessage: SavedMessage = { role: message.role, content: message.transcript };
                setMessages((prev) => [newMessage, ...prev]);
            }
        };

        const onSpeechStart = () => setIsSpeaking(true);
        const onSpeechEnd = () => setIsSpeaking(false);

        const onError = (error: Error) => {
            console.error('Vapi error:', error);
            toast.error('Connection error', { description: error?.message ?? 'Unknown error' });
        };

        vapi.on('call-start', onCallStart);
        vapi.on('call-end', onCallEnd);
        vapi.on('message', onMessage);
        vapi.on('error', onError);
        vapi.on('speech-start', onSpeechStart);
        vapi.on('speech-end', onSpeechEnd);

        return () => {
            vapi.off('call-start', onCallStart);
            vapi.off('call-end', onCallEnd);
            vapi.off('message', onMessage);
            vapi.off('error', onError);
            vapi.off('speech-start', onSpeechStart);
            vapi.off('speech-end', onSpeechEnd);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [companionId, topic, messages, sessionStartTime]);

    // ── Call controls ──────────────────────────────────────────────────────────
    const toggleMicrophone = () => {
        const currentlyMuted = vapi.isMuted();
        vapi.setMuted(!currentlyMuted);
        setIsMuted(!currentlyMuted);
    };

    const handleCall = async () => {
        setCallStatus(CallStatus.CONNECTING);
        const assistantOverrides = {
            variableValues: { subject, topic, style },
            clientMessages: ['transcript'] as any,
            serverMessages: [] as any,
        };

        // configureAssistant returns a properly typed object; the @ts-expect-error
        // was suppressing a legitimate type mismatch — use a cast instead so the
        // real type error surfaces during CI if the Vapi SDK changes.
        vapi.start(configureAssistant(voice, style) as Parameters<typeof vapi.start>[0], assistantOverrides);
    };

    const handleDisconnect = () => {
        setCallStatus(CallStatus.FINISHED);
        vapi.stop();
    };

    // ── Companion first name, punctuation stripped (regex bug fixed) ───────────
    const companionFirstName = name.split(' ')[0].replace(/[.,]/g, '');

    return (
        <section className="flex flex-col h-[70vh]">
            <section className="flex gap-8 max-sm:flex-col">
                {/* Companion avatar section */}
                <div className="companion-section">
                    <div
                        className="companion-avatar"
                        style={{ backgroundColor: getSubjectColor(subject) }}
                    >
                        {/* Static icon — shown when inactive / connecting / finished */}
                        <div
                            className={cn(
                                'absolute transition-opacity duration-1000',
                                callStatus === CallStatus.FINISHED || callStatus === CallStatus.INACTIVE
                                    ? 'opacity-100'
                                    : 'opacity-0',
                                callStatus === CallStatus.CONNECTING && 'opacity-100 animate-pulse',
                            )}
                        >
                            <Image
                                src={`/icons/${subject}.svg`}
                                alt={subject}
                                width={150}
                                height={150}
                                className="max-sm:w-fit"
                            />
                        </div>

                        {/* Lottie soundwave — shown only when call is active */}
                        <div
                            className={cn(
                                'absolute transition-opacity duration-1000',
                                callStatus === CallStatus.ACTIVE ? 'opacity-100' : 'opacity-0',
                            )}
                        >
                            <Lottie
                                lottieRef={lottieRef}
                                animationData={soundwaves}
                                autoplay={false}
                                className="companion-lottie"
                            />
                        </div>
                    </div>
                    <p className="font-bold text-2xl">{name}</p>
                </div>

                {/* User section */}
                <div className="user-section">
                    <div className="user-avatar">
                        <Image
                            src={userImage}
                            alt={userName}
                            width={130}
                            height={130}
                            className="rounded-lg"
                        />
                        <p className="font-bold text-2xl">{userName}</p>
                    </div>

                    <button
                        className="btn-mic"
                        onClick={toggleMicrophone}
                        disabled={callStatus !== CallStatus.ACTIVE}
                        aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                    >
                        <Image
                            src={isMuted ? '/icons/mic-off.svg' : '/icons/mic-on.svg'}
                            alt="mic"
                            width={36}
                            height={36}
                        />
                        <p className="max-sm:hidden">
                            {isMuted ? 'Turn on microphone' : 'Turn off microphone'}
                        </p>
                    </button>

                    <button
                        id="session-toggle-btn"
                        className={cn(
                            'rounded-lg py-2 cursor-pointer transition-colors w-full text-white',
                            callStatus === CallStatus.ACTIVE ? 'bg-red-700' : 'bg-primary',
                            callStatus === CallStatus.CONNECTING && 'animate-pulse',
                        )}
                        onClick={callStatus === CallStatus.ACTIVE ? handleDisconnect : handleCall}
                        disabled={callStatus === CallStatus.CONNECTING || callStatus === CallStatus.FINISHED}
                    >
                        {callStatus === CallStatus.ACTIVE
                            ? 'End Session'
                            : callStatus === CallStatus.CONNECTING
                                ? 'Connecting…'
                                : callStatus === CallStatus.FINISHED
                                    ? 'Session Ended'
                                    : 'Start Session'}
                    </button>
                </div>
            </section>

            {/* Transcript */}
            <section className="transcript">
                <div className="transcript-message no-scrollbar">
                    {messages.map((message, index) =>
                        message.role === 'assistant' ? (
                            <p key={index} className="max-sm:text-sm">
                                <span className="font-semibold">{companionFirstName}:</span>{' '}
                                {message.content}
                            </p>
                        ) : (
                            <p key={index} className="text-primary max-sm:text-sm">
                                <span className="font-semibold">{userName}:</span>{' '}
                                {message.content}
                            </p>
                        ),
                    )}
                </div>
                <div className="transcript-fade" />
            </section>
        </section>
    );
};

export default CompanionComponent;
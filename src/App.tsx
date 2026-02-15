import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type JSX } from "react";

type Note = {
	label: string;
	freq: number;
	key: string;
};

const notes: Note[] = [
	{ label: "Do", freq: 261.63, key: "1" },
	{ label: "Re", freq: 293.66, key: "2" },
	{ label: "Mi", freq: 329.63, key: "3" },
	{ label: "Fa", freq: 349.23, key: "4" },
	{ label: "Sol", freq: 392.0, key: "5" },
	{ label: "La", freq: 440.0, key: "6" },
	{ label: "Si", freq: 493.88, key: "7" },
	{ label: "Do'", freq: 523.26, key: "8" },
];

export default function SolfegePracticeApp(): JSX.Element {
	const audioCtxRef = useRef<AudioContext | null>(null);
	const [activeKey, setActiveKey] = useState<string | null>(null);
	const [volume, setVolume] = useState<number>(0.7);

	const playTone = useCallback((frequency: number, keyId: string): void => {
		setActiveKey(keyId);
		setTimeout(() => setActiveKey(null), 200);

		if (!audioCtxRef.current) {
			audioCtxRef.current = new AudioContext();
		}

		const ctx = audioCtxRef.current;
		if (!ctx) return;

		const gainNode: GainNode = ctx.createGain();

		// Create multiple harmonics for a richer piano-like sound
		const harmonics = [
			{ freq: frequency, gain: 1.0 },
			{ freq: frequency * 2, gain: 0.5 },
			{ freq: frequency * 3, gain: 0.3 },
			{ freq: frequency * 4, gain: 0.15 },
		];

		harmonics.forEach(({ freq, gain: harmonicGain }) => {
			const osc = ctx.createOscillator();
			const harmonicGainNode = ctx.createGain();

			osc.type = "triangle";
			osc.frequency.setValueAtTime(freq, ctx.currentTime);

			harmonicGainNode.gain.setValueAtTime(harmonicGain * 0.0001, ctx.currentTime);
			harmonicGainNode.gain.exponentialRampToValueAtTime(harmonicGain * volume, ctx.currentTime + 0.02);
			harmonicGainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.7);

			osc.connect(harmonicGainNode);
			harmonicGainNode.connect(gainNode);

			osc.start();
			osc.stop(ctx.currentTime + 1.7);
		});

		gainNode.connect(ctx.destination);
	}, [volume]);

	useEffect(() => {
		const handleKeyPress = (event: KeyboardEvent): void => {
			const key = event.key;
			const note = notes.find((n) => n.key === key);

			if (note) {
				const keyId = `${note.label}-${notes.indexOf(note)}`;
				playTone(note.freq, keyId);
			}
		};

		window.addEventListener("keydown", handleKeyPress);
		return () => window.removeEventListener("keydown", handleKeyPress);
	}, [playTone]);

	return (
		<div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-900">
			<div className="text-center mb-8">
				<h1 className="text-6xl font-extralight text-white tracking-wide">Solfege Piano</h1>
				<p className="text-slate-300 text-xl">Click a key or press 1-8 on your keyboard</p>
			</div>

			<div className="mb-6 flex items-center gap-4">
				<span className="text-slate-300 text-sm">Volume:</span>
				<input
					type="range"
					min="0"
					max="1"
					step="0.01"
					value={volume}
					onChange={(e) => setVolume(parseFloat(e.target.value))}
					className="w-48 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-400"
				/>
				<span className="text-slate-400 text-sm font-mono w-12">{Math.round(volume * 100)}%</span>
			</div>

			<div className="bg-slate-800 rounded-2xl p-8">
				<div className="flex gap-0.5 bg-slate-950 p-6 rounded-xl">
					{notes.map((note: Note, index: number) => {
						const keyId = `${note.label}-${index}`;
						const isActive = activeKey === keyId;

						return (
							<motion.button
								key={keyId}
								onClick={() => playTone(note.freq, keyId)}
								whileHover={{ y: -2 }}
								animate={{
									y: isActive ? 6 : 0,
								}}
								transition={{ type: "spring", stiffness: 400, damping: 25 }}
								className="relative group"
							>
								<div className="relative w-20 sm:w-24 md:w-28 lg:w-32 h-56 sm:h-64 md:h-72 lg:h-80">
									<div
										className={`
											absolute inset-0 rounded-b-2xl
											bg-white
											border-2 border-gray-300
											shadow-[0_8px_16px_rgba(0,0,0,0.3),inset_0_2px_4px_rgba(255,255,255,0.8)]
											${isActive ? "brightness-90 shadow-[inset_0_4px_12px_rgba(0,0,0,0.3)]" : ""}
											transition-all duration-100
										`}
									/>

									<div className="absolute bottom-8 left-0 right-0 flex flex-col items-center pointer-events-none gap-1">
										<span className="text-gray-700 text-lg font-semibold tracking-wider group-hover:text-gray-900 transition-colors">
											{note.label}
										</span>
										<span className="text-xs text-gray-500 font-mono bg-gray-200 px-2 py-0.5 rounded">
											{note.key}
										</span>
									</div>
								</div>
							</motion.button>
						);
					})}
				</div>
			</div>

			<div className="mt-8 text-center">
				<p className="text-slate-400 text-sm">Press any key to practice your solfege</p>
			</div>
		</div>
	);
}

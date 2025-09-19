import { useContext, useEffect, useRef, useState } from 'react';
import { AudioContext } from "./context/AudioContext";
import { FaPlay } from 'react-icons/fa6';
import { FaSave } from "react-icons/fa";
import { IoPause } from "react-icons/io5";



function Slider() {
	const [isPlaying, setIsPlaying] = useState(false);
	const audio = useContext(AudioContext);
	const { url, progress, setProgress, saveAudio, currentAudio, isChunkedMode, currentChunkIndex, textChunks, generateChunkedAudio } = audio;
	const audioRef = useRef(null);

	console.log("audio-url", url);
	// console.log("audio-progress", progress);
	// console.log("audioRef.current", audioRef.current);


	// Update progress as audio plays
	useEffect(() => {
		const audioElement = audioRef.current;
		if (!audioElement) return;

		const updateProgress = () => {
			const currentProgress =
				(audioElement.currentTime / audioElement.duration) * 100 || 0;
			setProgress(currentProgress);
		};

		audioElement.addEventListener("timeupdate", updateProgress);

		// When audio ends, set isPlaying to false to switch button back to play
		const handleEnded = () => setIsPlaying(false);
		audioElement.addEventListener("ended", handleEnded);

		// Cleanup listener on unmount
		return () => {
			audioElement.removeEventListener("timeupdate", updateProgress);
			audioElement.removeEventListener("ended", handleEnded);
		};

		
	}, [url, setProgress]);

	// Play or pause audio on button click
	const handlePlayPause = () => {
		const audioElement = audioRef.current;
		if (!audioElement) return;

		if (isPlaying) {
			audioElement.pause();
		} else {
			audioElement.play();
		}
		setIsPlaying(!isPlaying);
	};

	// Seek audio when slider changes
	const handleSliderChange = (e) => {
		const audioElement = audioRef.current;
		if (!audioElement) return;

		const newProgressValue = e.target.value;
		const newTime = (newProgressValue / 100) * audioElement.duration;
		audioElement.currentTime = newTime;
		setProgress(newProgressValue);
	};

	return (
		<div className="w-full space-y-4">
			{isChunkedMode && (
				<div className="bg-[#2C2540] p-3 rounded-lg border border-[#3A3452] text-center">
					<p className="text-white text-sm">
						Chunk {currentChunkIndex}/{textChunks.length}
					</p>
					<p className="text-gray-400 text-xs">
						Long text is being processed in chunks
					</p>
				</div>
			)}

			<div className="flex items-center justify-center space-x-4 w-full">
				<button
					type="button"
					onClick={handlePlayPause}
					className="btn-primary p-4 rounded-full"
					disabled={!url}
				>
					{isPlaying ? <IoPause size={20} /> : <FaPlay size={20} />}
				</button>
				<audio ref={audioRef} src={url} />
				<input
					type="range"
					min="0"
					max="100"
					value={progress}
					onChange={handleSliderChange}
					className="w-full"
				/>
				<button
					type="button"
					onClick={saveAudio}
					className="btn-primary p-4 rounded-full"
					disabled={!currentAudio}
					title="Save Audio"
				>
					<FaSave size={20} /> <span>Save</span>
				</button>
			</div>

			{/* Next Chunk Button */}
			{isChunkedMode && currentChunkIndex < textChunks.length && (
				<div className="flex justify-center">
					<button
						type="button"
						onClick={() => generateChunkedAudio(currentChunkIndex)}
						className="btn-start btn-purple px-6 py-2"
						disabled={audio.isPending}
					>
						{audio.isPending
							? "Generating..."
							: `Generate Next Chunk (${currentChunkIndex + 1}/${
									textChunks.length
							  })`}
					</button>
				</div>
			)}
		</div>
	);
}

export default Slider
import { useContext } from 'react';
import { IoMdArrowBack } from 'react-icons/io';
import { FaPlay, FaTrash, FaDownload } from 'react-icons/fa';
import { AudioContext } from './context/AudioContext';

function AudioFiles() {
	const { savedAudios, deleteAudio } = useContext(AudioContext);

	const handlePlay = (audioUrl) => {
		const audio = new Audio(audioUrl);
		audio.play();
	};

	const handleDownload = (audioUrl, fileName) => {
		const link = document.createElement('a');
		link.href = audioUrl;
		link.download = fileName || 'audio.mp3';
		link.click();
	};

	const formatDate = (dateString) => {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	};

	return (
		<>
			<button
				onClick={() => window.history.back()}
				className="flex place-items-center gap-4 w-fit p-2 btn-gray text-white absolute top-5 left-5 rounded-lg "
			>
				<IoMdArrowBack size={20} color="white" />
				Back
			</button>

			<div className="flex-center">
				<main className="container w-full">
					<h1 className="h1 text-center my-4">My Audio Files</h1>

					{savedAudios.length === 0 ? (
						<p className="text-center text-gray-400">
							You have no saved audio files yet. Generate and save audio to see your files here.
						</p>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
							{savedAudios.map((audio) => (
								<div key={audio.id} className="bg-[#2C2540] rounded-lg p-4 border border-[#3A3452]">
									<div className="mb-3">
										<p className="text-white font-medium mb-1">{audio.text}</p>
										<p className="text-sm text-gray-400">
											{audio.voice} • {audio.language}
										</p>
										<p className="text-xs text-gray-500">
											{formatDate(audio.createdAt)}
										</p>
									</div>
									<div className="flex space-x-2">
										<button
											onClick={() => handlePlay(audio.url)}
											className="btn-primary p-2 rounded"
											title="Play"
										>
											<FaPlay size={14} />
										</button>
										<button
											onClick={() => handleDownload(audio.url, audio.fileName)}
											className="btn-start btn-gray p-2 rounded"
											title="Download"
										>
											<FaDownload size={14} />
										</button>
										<button
											onClick={() => deleteAudio(audio.id)}
											className="btn-start bg-red-600 hover:bg-red-700 p-2 rounded"
											title="Delete"
										>
											<FaTrash size={14} />
										</button>
									</div>
								</div>
							))}
						</div>
					)}
				</main>
			</div>
		</>
	);
}

export default AudioFiles
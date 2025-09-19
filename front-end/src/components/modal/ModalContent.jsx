import { useContext, useState, useMemo } from "react";
import { IoIosSearch } from "react-icons/io";
import { IoMdClose } from "react-icons/io";
import { ModalContext } from "./ModalContext";
import { AudioContext } from "../context/AudioContext";


function ModalContent() {
	const [searchTerm, setSearchTerm] = useState("");
	const modal = useContext(ModalContext);
	const { closeModal } = modal;
	const {
		languages,
		setSelectedLanguage,
		setSelectedVoice,
		voices,
		selectedLanguage,
	} = useContext(AudioContext);

	// Filter voices based on search term
	const filteredVoices = useMemo(() => {
		if (!searchTerm) return voices.slice(0, 20); // Show first 20 by default
		return voices.filter(voice => 
			voice.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			voice.LanguageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			voice.LanguageCode.toLowerCase().includes(searchTerm.toLowerCase())
		);
	}, [voices, searchTerm]);

	const handleVoiceSelect = (voice) => {
		setSelectedLanguage(voice.LanguageCode);
		setSelectedVoice(voice.Id);
		closeModal(); // Close modal after selection
	};


	return (
		<div
			onClick={(e) => e.stopPropagation()}
			className="container w-fit bg-[#1E1B29] relative "
		>
			<div className="flex justify-center w-full items-center">
				<button className="absolute top-4 right-4" onClick={() => closeModal()}>
					<IoMdClose />
				</button>
				<h1 className="h1 mt-2 text-center">Select Voice</h1>
			</div>

			<div className="relative flex items-center my-4 w-[80%] mx-auto">
				<IoIosSearch className="absolute left-3 text-gray-400" size={20} />
				<input
					type="text"
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					placeholder="Search voices or languages..."
					className="w-full outline-0 border border-[#4E4569] focus:border-2 focus:outline-0 rounded-lg p-2 pl-10 text-base bg-[#2C2540] text-white"
				/>
			</div>

			<div className="w-full my-4">
				{voices?.length === 0 && (
					<p className="text-center text-sm text-gray-400">
						No voices available, generate audio to see voices.
					</p>
				)}
				{searchTerm && filteredVoices.length === 0 && (
					<p className="text-center text-sm text-gray-400">
						No voices found matching "{searchTerm}"
					</p>
				)}
				{!searchTerm && voices.length > 20 && (
					<p className="text-center text-sm text-gray-400 mb-2">
						Showing first 20 voices. Use search to find more.
					</p>
				)}
			</div>
			<div className="voices grid grid-cols-1 gap-2 mb-4 w-full max-h-96 overflow-y-auto">
				{filteredVoices?.map((voice) => {
					return (
						<button
							key={voice.Id}
							className={`btn-start hover:bg-[#453c5c] text-left p-3 ${
								selectedVoice === voice.Id ? "btn-purple" : "btn-gray"
							}`}
							onClick={() => handleVoiceSelect(voice)}
						>
							<div className="flex justify-between items-center">
								<div>
									<span className="font-medium">{voice.Name}</span>
									<span className="text-sm text-gray-400 ml-2">({voice.Gender})</span>
								</div>
								<span className="text-sm text-gray-300">{voice.LanguageName}</span>
							</div>
						</button>
					);
				})}
			</div>
		</div>
	);
}

export default ModalContent;

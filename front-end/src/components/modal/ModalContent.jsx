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

	// Filter languages based on search term
	const filteredLanguages = useMemo(() => {
		if (!searchTerm) return languages.slice(0, 20); // Show first 20 by default
		return languages.filter(lang => 
			lang.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			lang.code.toLowerCase().includes(searchTerm.toLowerCase())
		);
	}, [languages, searchTerm]);

	const handleLanguageSelect = (code) => {
		setSelectedLanguage(code);

		// Select a default voice from that language
		const defaultVoice = voices.find((v) => v.LanguageCode === code);
		if (defaultVoice) {
			setSelectedVoice(defaultVoice.Id);
		}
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
				<h1 className="h1 mt-2 text-center">Select Language</h1>
			</div>

			<div className="relative flex items-center my-4 w-[80%] mx-auto">
				<IoIosSearch className="absolute left-3 text-gray-400" size={20} />
				<input
					type="text"
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					placeholder="Search languages..."
					className="w-full outline-0 border border-[#4E4569] focus:border-2 focus:outline-0 rounded-lg p-2 pl-10 text-base bg-[#2C2540] text-white"
				/>
			</div>

			<div className="w-full my-4">
				{languages?.length === 0 && (
					<p className="text-center text-sm text-gray-400">
						No languages available, generate audio to see languages.
					</p>
				)}
				{searchTerm && filteredLanguages.length === 0 && (
					<p className="text-center text-sm text-gray-400">
						No languages found matching "{searchTerm}"
					</p>
				)}
				{!searchTerm && languages.length > 20 && (
					<p className="text-center text-sm text-gray-400 mb-2">
						Showing first 20 languages. Use search to find more.
					</p>
				)}
			</div>
			<div className="languages grid grid-cols-2 gap-4 mb-4 w-full max-h-96 overflow-y-auto">
				{filteredLanguages?.map(({ code, name }) => {
					const voiceForLang = voices.find((v) => v.LanguageCode === code);

					// Format: English (Joanna)
					const buttonLabel = voiceForLang
						? `${name} (${voiceForLang.Name})`
						: name;

					return (
						<button
							key={code}
							className={`btn-start hover:bg-[#453c5c] ${
								selectedLanguage === code ? "btn-purple" : "btn-gray"
							}`}
							onClick={() => handleLanguageSelect(code)}
						>
							{buttonLabel}
						</button>
					);
				})}
			</div>
		</div>
	);
}

export default ModalContent;

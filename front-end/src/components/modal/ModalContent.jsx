import { useContext } from "react";
import { IoIosSearch } from "react-icons/io";
import { IoMdClose } from "react-icons/io";
import { ModalContext } from "./ModalContext";
import { AudioContext } from "../context/AudioContext";


function ModalContent() {
	const modal = useContext(ModalContext);
	const { closeModal } = modal;
	const {
		languages,
		setSelectedLanguage,
		setSelectedVoice,
		voices,
		selectedLanguage,
	} = useContext(AudioContext);

	console.log("languages", languages);
	const handleLanguageSelect = (code) => {
		setSelectedLanguage(code);

		// Select a default voice from that language
		const defaultVoice = voices.find((v) => v.LanguageCode === code);
		if (defaultVoice) {
			setSelectedVoice(defaultVoice.Id);
		}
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

			<div tabIndex="-1" className=" flex items-center my-4 w-[80%] mx-auto ">
				<button className="absolute left-20">
					<IoIosSearch size={20} />
				</button>
				<input
					type="text"
					placeholder="Search..."
					className="w-full outline-0 border border-[#4E4569] focus:border-2 focus:outline-0 rounded-4xl p-2 pl-10 text-base relative"
				/>
			</div>

			<div className="w-full my-4">
				{languages?.length === 0 && (
					<p className="text-center text-sm text-gray-400">
						No languages available, generate audio to see languages.
					</p>
				)}
			</div>
			<div className="languages grid grid-cols-2 gap-4 mb-4 w-full">
				{languages?.map(({ code, name }) => {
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

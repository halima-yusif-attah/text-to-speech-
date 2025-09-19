import { useContext } from "react";
import Slider from "./Slider";
import { ModalContext } from "./modal/ModalContext";
import Backdrop from "./modal/Backdrop";
import { IoMdArrowBack } from "react-icons/io";
import { AudioContext } from "./context/AudioContext";
import { useNavigate } from "react-router-dom";

function AddText() {
	const audio = useContext(AudioContext);
	const { text, setText, isPending, handleSubmit, voices } = audio;
	const modal = useContext(ModalContext);
	const { openModal, showModal } = modal;
	const navigate = useNavigate();





	return (
		<>
			{showModal && <Backdrop />}
			<button
				onClick={() => navigate("/")}
				className="flex place-items-center gap-4 w-fit p-2 btn-gray text-white absolute top-5 left-5 rounded-lg "
			>
				<IoMdArrowBack size={20} color="white" />
				Back
			</button>
			<div className="flex-center">
				<form className="container" onSubmit={handleSubmit}>
					<h1 className="h1">Type Text</h1>

					<div className="w-full">
						<textarea
							name="text"
							id="text"
							cols="5"
							rows="5"
							value={text}
							onChange={(e) => setText(e.target.value)}
							placeholder="Enter text here.."
							className="w-full p-4 rounded-lg bg-[#2C2540] text-white text-xl focus:outline-none focus:border-2 border border-[#3A3452]"
						></textarea>
					</div>

					{/* Voice Selection Display */}
					<div className="w-full mb-4">
						<div className="flex items-center justify-between p-3 bg-[#2C2540] rounded-lg border border-[#3A3452]">
							<div className="text-white">
								<span className="text-sm text-gray-400">Selected Voice: </span>
								<span className="font-medium">{voices.find(v => v.Id === audio.selectedVoice)?.Name || "Joanna"}</span>
								<span className="text-sm text-gray-400 ml-2">({voices.find(v => v.Id === audio.selectedVoice)?.LanguageName || "US English"})</span>
							</div>
							<button
								type="button"
								className="btn-start btn-gray text-sm"
								onClick={() => openModal()}
							>
								Change Voice
							</button>
						</div>
					</div>

					<div className="flex-center space-x-4">
						<button
							className="btn-start btn-purple"
							type="submit"
							disabled={isPending}
						>
							{isPending ? "Submitting..." : "Convert to speech"}
						</button>
					</div>

					<Slider />
				</form>
			</div>
		</>
	);
}

export default AddText;

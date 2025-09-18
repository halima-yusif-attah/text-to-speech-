import { useContext } from "react";
import Slider from "./Slider";
import { ModalContext } from "./modal/ModalContext";
import Backdrop from "./modal/Backdrop";
import { IoMdArrowBack } from "react-icons/io";
import { AudioContext } from "./context/AudioContext";

function AddText() {
	// const [url, setUrl] = useState("");
	const audio = useContext(AudioContext);
	const { text, setText, isPending, handleSubmit } = audio;
	const modal = useContext(ModalContext);
	const { openModal, showModal } = modal;





	return (
		<>
			{showModal && <Backdrop />}
			<button
				onClick={() => window.history.back()}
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

					<div className="flex-center space-x-4">
						<button
							className="btn-start btn-purple"
							type="submit"
							disabled={isPending}
						>
							{isPending ? "Submitting..." : "Convert to speech"}
						</button>
						<button
							type="button"
							className="btn-start btn-gray"
							onClick={() => openModal()}
						>
							Select language
						</button>
					</div>

					<Slider />
				</form>
			</div>
		</>
	);
}

export default AddText;

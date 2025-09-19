import { useContext } from "react";
import Slider from "./Slider";
import { ModalContext } from "./modal/ModalContext";
import Backdrop from "./modal/Backdrop";
import { IoMdArrowBack } from "react-icons/io";
import { AudioContext } from "./context/AudioContext";
import { useNavigate } from "react-router-dom";

function AddLink() {
	const modal = useContext(ModalContext);
	const audio = useContext(AudioContext);
	const { openModal, showModal } = modal;
	const { extractedText, isPending, handleSubmit, fetchTextFromUrl, link, setLink } = audio;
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
					<h1 className="h1"> Read Blog Post</h1>

					<div className="w-full">
						<input
							type="text"
							placeholder="Add URL here.."
							className="w-full border rounded-md p-2"
							value={link}
							onChange={(e) => setLink(e.target.value)}
						/>
					</div>

					<div className="border w-full rounded-md">
						<textarea
							value={extractedText}
							readOnly
							placeholder="Text will appear here after extraction"
							rows={10}
							className="w-full p-2 rounded-md resize-none outline-none bg-gray-50"
						/>
					</div>

					<div className="flex-center space-x-4">
						<button
							type="button"
							className="btn-start btn-purple"
							disabled={isPending}
							onClick={(e) => {
								e.preventDefault();
								fetchTextFromUrl(link);
							}}
						>
							{isPending ? "Submitting..." : "Extract text"}
						</button>
						<button
							className="btn-start bg-[#3F3D56] hover:bg-[#57536D] border border-[#A855F7] text-white"
							type="submit"
							disabled={isPending}
						>
							{isPending ? "Generating..." : "Generate Audio"}
						</button>
						<button
							type="button"
							className="btn-start btn-gray"
							onClick={() => openModal()}
						>
							Select Voice
						</button>
					</div>

					<Slider />
				</form>
			</div>
		</>
	);
}

export default AddLink;

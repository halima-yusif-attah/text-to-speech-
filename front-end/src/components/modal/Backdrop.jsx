import { useContext } from "react";
import ModalContent from "./ModalContent";
import { ModalContext } from "./ModalContext";

function Backdrop() {
	const modal = useContext(ModalContext);
	const { showModal, closeModal } = modal;
	if (!showModal) return null;

	
	return (
		<div
			onClick={() => closeModal()}
			className="fixed inset-0 z-[1040] bg-black/40 backdrop-blur-[5px] opacity-100 "
		>
			<div
				className="w-full flex items-center justify-center h-full"
				
			>
				<ModalContent />
			</div>
		</div>
	);
}

export default Backdrop;

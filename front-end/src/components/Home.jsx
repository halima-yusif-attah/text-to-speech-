import { useNavigate } from 'react-router-dom';
import logo from "../assets/logo2.png";

function Home() {
    let navigate = useNavigate();

  return (
		<div className="flex-center">
			<main className="container space-y-4">
				<div className="w-full object-contain flex-center">
					<img src={logo} alt="waveform logo" className='size-[40%]'/>
				</div>
				<div className="mt-2">
					<h1 className="text-[2.5rem] font-bold text-center mb-4 ">
						{" "}
						Text to speech{" "}
					</h1>
					<p className="text-base ">
						Convert typed text or blog post into a natural audio
					</p>
				</div>
				<div className="flex space-x-4 w-full justify-center items-center ">
					<button
						className="btn-start btn-purple"
						onClick={() => navigate("/add-text")}
					>
						Type text
					</button>
					<button
						className="btn-start btn-gray"
						onClick={() => navigate("/add-link")}
					>
						Read blog
					</button>
					<button
						className="btn-start bg-[#3F3D56] hover:bg-[#57536D] border border-[#A855F7] text-white"
						onClick={() => navigate("/files")}
					>
						My Audio Files
					</button>
				</div>
			</main>
		</div>
	);
}

export default Home
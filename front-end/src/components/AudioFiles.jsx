
import { IoMdArrowBack } from 'react-icons/io';

const savedfiles = [
    {id: 1, name: "file1.mp3"},
    {id: 2, name: "file2.mp3"},
    {id: 3, name: "file3.mp3"},
]

function AudioFiles() {

  return (
		<>
			<button
				onClick={() => window.history.back()}
				className="flex place-items-center gap-4 w-fit p-2 btn-gray text-white absolute top-5 left-5 rounded-lg "
			>
				<IoMdArrowBack size={20} color="white" />
				Back
			</button>

			<div className=" flex-center">
				<main className="container w-full ">
					<h1 className="h1 text-center my-4">My Audio Files</h1>

					{savedfiles.length === 0 ? (
						<p className="text-center">
							You have no audio files yet. Convert text to speech to see your
							audio files here.
						</p>
					) : (
                          <div className="grid grid-cols-2 gap-4  w-full">
                            {savedfiles.map((file) => (
                                <div key={file.id} className="bg-[#2C2540] rounded-lg p-2 w-full">
                                    {file.name}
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
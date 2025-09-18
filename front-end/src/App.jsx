import Home from "./components/Home";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AddText from "./components/AddText";
import AddLink from "./components/AddLink";
import ModalProvider from "./components/modal/ModalProvider";
import AudioFiles from "./components/AudioFiles";
import AudioProvider from "./components/context/AudioProvider";
import { Toaster } from "react-hot-toast";


function App() {
	const router = createBrowserRouter([
		{
			path: "/",
			element: <Home />,
		},
		{
			path: "/add-text",
			element: <AddText />,
		},
		{
			path: "/add-link",
			element: <AddLink />,
		},
		{
			path: "/files",
			element: <AudioFiles />,
		},
	]);

	return (
		<div className="z-0 bg-[#1E1B29] min-h-screen  flex items-center justify-center relative">
			<ModalProvider>
				<AudioProvider>
					<RouterProvider router={router} />
					<Toaster position="top-center"/>
				</AudioProvider>
			</ModalProvider>
		</div>
	);
}

export default App;

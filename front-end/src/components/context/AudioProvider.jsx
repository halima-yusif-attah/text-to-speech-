import { useEffect, useState } from 'react'
import { AudioContext } from './AudioContext';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || "https://l0pv9n6z5j.execute-api.us-east-1.amazonaws.com";

function AudioProvider({ children }) {
    const [text, setText] = useState("");
	const [url, setUrl] = useState(null);
	const [link, setLink] = useState("")
    const [isPending, setIsPending] = useState(false);
    const [progress, setProgress] = useState(0);
	const [languages, setLanguages] = useState([]); 
	const [voices, setVoices] = useState([]); 
	const [selectedLanguage, setSelectedLanguage] = useState(null);
	const [selectedVoice, setSelectedVoice] = useState("Joanna");

   console.log("link-entered1", link);

	useEffect(() => {
		fetchVoices();
	}, []);


	const handleSubmit = async (e) => {
    e.preventDefault();
    setIsPending(true);

    try {
        let textToUse = text;

        // If a link is provided, fetch extracted text first
        if (link) {
            const fetchResponse = await fetch(
                `${API_URL}/synthesize`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: link, action: "fetchOnly" })
                }
            );

            if (!fetchResponse.ok) {
                const errorData = await fetchResponse.json();
                toast.error(errorData.error || "Failed to fetch text from URL");
                setIsPending(false);
                return;
            }

            const fetchData = await fetchResponse.json();
            textToUse = fetchData.text;

            setText(textToUse); // show fetched text in UI
            toast.success("Text extracted successfully from URL!");
        }

        if (!textToUse || textToUse.trim() === "") {
            toast.error("Please enter text or provide a valid URL");
            setIsPending(false);
            return;
        }

        // Now submit the text for audio generation
        const synthResponse = await fetch(
            `${API_URL}/synthesize`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: textToUse,
                    voiceId: "Joanna",
                    languageCode: "en-US"
                }),
            }
        );

        if (!synthResponse.ok) {
            const errorData = await synthResponse.json();
            toast.error(errorData.error || "Failed to generate audio");
            setIsPending(false);
            return;
        }

        const synthData = await synthResponse.json();
        setUrl(synthData.url); // set presigned audio URL
        toast.success("Audio generated successfully!");

    } catch (error) {
        console.error("Error in handleSubmit:", error);
        toast.error("Oops! Something went wrong: " + error.message);
    } finally {
        setIsPending(false);
    }
};


	// const handleSubmit = async (e) => {
	// 	e.preventDefault();
	// 	setIsPending(true);

	// 	try {
	// 		let textToUse = text;

	// 		// If a link is provided, fetch extracted text first
	// 		if (link) {
	// 			const fetchResponse = await fetch(
	// 				"https://l0pv9n6z5j.execute-api.us-east-1.amazonaws.com/synthesize",
	// 				{
	// 					method: "POST",
	// 					headers: { "Content-Type": "application/json" },
	// 					body: JSON.stringify({ url: link, action: "fetchOnly" }),
	// 				}
	// 			);

	// 			if (!fetchResponse.ok) {
	// 				const errorData = await fetchResponse.json();
	// 				toast.error(errorData.error || "Failed to fetch text from URL");
	// 				setIsPending(false);
	// 				return;
	// 			}

	// 			const fetchData = await fetchResponse.json();
	// 			textToUse = fetchData.text;

	// 			setText(textToUse); // show fetched text in UI
	// 			toast.success("Text extracted successfully from URL!");
	// 		}

	// 		if (!textToUse || textToUse.trim() === "") {
	// 			toast.error("Please enter text or provide a valid URL");
	// 			setIsPending(false);
	// 			return;
	// 		}

	// 		// Now submit the text for audio generation
	// 		const synthResponse = await fetch(
	// 			"https://l0pv9n6z5j.execute-api.us-east-1.amazonaws.com/synthesize",
	// 			{
	// 				method: "POST",
	// 				headers: { "Content-Type": "application/json" },
	// 				body: JSON.stringify({
	// 					text: textToUse,
	// 					voiceId: "Joanna",
	// 					languageCode: "en-US",
	// 				}),
	// 			}
	// 		);

	// 		if (!synthResponse.ok) {
	// 			const errorData = await synthResponse.json();
	// 			toast.error(errorData.error || "Failed to generate audio");
	// 			setIsPending(false);
	// 			return;
	// 		}

	// 		const synthData = await synthResponse.json();
	// 		setUrl(synthData.url); // set presigned audio URL
	// 		toast.success("Audio generated successfully!");
	// 	} catch (error) {
	// 		console.error("Error in handleSubmit:", error);
	// 		toast.error("Oops! Something went wrong: " + error.message);
	// 	} finally {
	// 		setIsPending(false);
	// 	}
	// };


	const fetchTextFromUrl = async (link) => {
		if (!link) {
			toast.error("Please enter a valid URL");
			return;
		}
		console.log("fetchurl", link);

		// Call backend to fetch and extract text from the URL
		try {
			const response = await fetch(
				`${API_URL}/synthesize`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						link,
						action: "fetchOnly",
					}),
				}
			);
			if (!response.ok) {
				console.error(
					"Extract text not ok:",
					response.status,
					response.statusText
				);
				toast.error("Failed to extract text");
				return;
			}
			const data = await response.json();
			console.log("Fetched text:", data);
			setText(data.text); // show it in the UI
			toast.success("Text extracted successfully!");
		} catch (error) {
			console.error("Error fetching text:", error);
			toast.error("Failed to extract text");
		}
	};

	// const fetchVoices = async () => {
	// 	try {
	// 		const response = await fetch("https://l0pv9n6z5j.execute-api.us-east-1.amazonaws.com/synthesize", {
	// 			method: "POST",
	// 			headers: { "Content-Type": "application/json" },
	// 			body: JSON.stringify({ action: "listVoices" }),
	// 		});

	// 		if (!response.ok) {
	// 			console.error("Voice Response not ok:", response.status, response.statusText);
	// 			return;
	// 		}

	// 		const data = await response.json();
	// 		console.log("Voices response:", data);
			
	// 		const allVoices = data.voices;
	// 		if (!allVoices) {
	// 			console.error("No voices in response:", data);
	// 			return;
	// 		}

	// 		setVoices(allVoices);

	// 		const uniqueLanguages = Array.from(
	// 			new Map(
	// 				allVoices.map((v) => [v.LanguageCode, v.LanguageName])
	// 			).entries()
	// 		).map(([code, name]) => ({ code, name }));

	// 		setLanguages(uniqueLanguages);
	// 	} catch (err) {
	// 		console.error("Failed to load voices:", err);
	// 	}
	// };


	const fetchVoices = async () => {
		console.log("Fetching voices from:", `${API_URL}/synthesize`);
		try {
			const response = await fetch(
				`${API_URL}/synthesize`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: "listVoices"
					}),
				}
			);

			console.log("Voice response status:", response.status);

			if (!response.ok) {
				const errorText = await response.text();
				console.error("Voice Response error:", response.status, errorText);
				toast.error("Failed to load voices");
				return;
			}

			const data = await response.json();
			console.log("Voices data received:", data);
			
			const allVoices = data.voices;

			if (!allVoices || allVoices.length === 0) {
				console.error("No voices in response:", data);
				toast.error("No voices available");
				return;
			}

			console.log(`Loaded ${allVoices.length} voices`);
			setVoices(allVoices);

			// Get distinct languages
			const uniqueLanguages = Array.from(
				new Map(
					allVoices.map((v) => [v.LanguageCode, v.LanguageName])
				).entries()
			).map(([code, name]) => ({ code, name }));

			console.log(`Found ${uniqueLanguages.length} languages`);
			setLanguages(uniqueLanguages);
			toast.success(`Loaded ${allVoices.length} voices`);
		} catch (err) {
			console.error("Failed to load voices:", err);
			toast.error("Error loading voices: " + err.message);
		}
	};



    const value = {
			url,
			text,
			setText,
			isPending,
			setIsPending,
			handleSubmit,
			fetchTextFromUrl,
			link,
			setLink,
			progress,
			setProgress,
			languages,
			voices,
			selectedLanguage,
			setSelectedLanguage,
			selectedVoice,
			setSelectedVoice,
		};
	return (
		<AudioContext.Provider value={value}>{children}</AudioContext.Provider>
	);
}

export default AudioProvider
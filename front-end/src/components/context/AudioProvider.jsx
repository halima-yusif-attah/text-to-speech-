import { useEffect, useState } from 'react'
import { AudioContext } from './AudioContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || "https://l0pv9n6z5j.execute-api.us-east-1.amazonaws.com";

function AudioProvider({ children }) {
    const [text, setText] = useState("");
	const [extractedText, setExtractedText] = useState("");
	const [url, setUrl] = useState(null);
	const [link, setLink] = useState("")
    const [isPending, setIsPending] = useState(false);
    const [progress, setProgress] = useState(0);
	const [languages, setLanguages] = useState([]); 
	const [voices, setVoices] = useState([]); 
	const [selectedLanguage, setSelectedLanguage] = useState(null);
	const [selectedVoice, setSelectedVoice] = useState("Joanna");
	const [savedAudios, setSavedAudios] = useState([]);
	const [currentAudio, setCurrentAudio] = useState(null);
	const [textChunks, setTextChunks] = useState([]);
	const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
	const [isChunkedMode, setIsChunkedMode] = useState(false);
	const navigate = useNavigate();

	useEffect(() => {
		fetchVoices();
		const saved = localStorage.getItem('savedAudios');
		if (saved) {
			setSavedAudios(JSON.parse(saved));
		}
	}, []);


	const handleSubmit = async (e) => {
    e.preventDefault();
    setIsPending(true);

    try {
        let textToUse = text;

        if (link) {
            // Use extracted text if available, otherwise fetch it
            if (extractedText) {
                textToUse = extractedText;
            } else {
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
                setExtractedText(textToUse);
            }
            toast.success("Generating audio from extracted text...");
        }

        if (!textToUse || textToUse.trim() === "") {
            toast.error("Please enter text or provide a valid URL");
            setIsPending(false);
            return;
        }

        // Get selected voice language code
        const selectedVoiceObj = voices.find(v => v.Id === selectedVoice);
        const voiceLanguageCode = selectedVoiceObj ? selectedVoiceObj.LanguageCode : "en-US";
        
        console.log(`Using voice: ${selectedVoice}, language: ${voiceLanguageCode}, text length: ${textToUse.length}`);
        
        // Check if text is too long and needs chunking
        if (textToUse.length > 2900) {
            const chunks = splitTextIntoChunks(textToUse);
            setTextChunks(chunks);
            setCurrentChunkIndex(0);
            setIsChunkedMode(true);
            toast.error(`Text is long (${textToUse.length} chars). Will process in ${chunks.length} chunks.`);
            
            // Generate first chunk
            await generateChunkedAudio(0);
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
                    voiceId: selectedVoice,
                    languageCode: voiceLanguageCode
                }),
            }
        );

        if (!synthResponse.ok) {
            const errorData = await synthResponse.json();
            console.error("Synthesis error:", errorData);
            if (errorData.error && errorData.error.includes('limit')) {
                toast.error("Text is too long for this voice. Try selecting a neural voice or shortening the text.");
            } else {
                toast.error(errorData.error || "Failed to generate audio");
            }
            setIsPending(false);
            return;
        }

        const synthData = await synthResponse.json();
        setUrl(synthData.url);
        
        // Store current audio info for potential saving
        setCurrentAudio({
            id: Date.now(),
            url: synthData.url,
            text: textToUse.substring(0, 100) + (textToUse.length > 100 ? '...' : ''),
            voice: selectedVoiceObj?.Name || selectedVoice,
            language: selectedVoiceObj?.LanguageName || 'English',
            createdAt: new Date().toISOString(),
            fileName: synthData.file
        });
        
        toast.success(`Audio generated with ${selectedVoiceObj?.Name || selectedVoice} voice!`);

    } catch (error) {
        console.error("Error in handleSubmit:", error);
        toast.error("Oops! Something went wrong: " + error.message);
    } finally {
        setIsPending(false);
    }
};



	const fetchTextFromUrl = async (link) => {
		if (!link) {
			toast.error("Please enter a valid URL");
			return;
		}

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
						url: link,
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
			setExtractedText(data.text); 
			toast.success("Text extracted successfully!");
		} catch (error) {
			console.error("Error fetching text:", error);
			toast.error("Failed to extract text");
		}
	};

	const fetchVoices = async () => {
		// Curated list of reliable neural voices
		const curatedVoices = [
			// English (US)
			{ Id: "Joanna", Name: "Joanna", Gender: "Female", LanguageCode: "en-US", LanguageName: "English (US)" },
			{ Id: "Matthew", Name: "Matthew", Gender: "Male", LanguageCode: "en-US", LanguageName: "English (US)" },
			{ Id: "Amy", Name: "Amy", Gender: "Female", LanguageCode: "en-US", LanguageName: "English (US)" },
			{ Id: "Brian", Name: "Brian", Gender: "Male", LanguageCode: "en-US", LanguageName: "English (US)" },
			
			// English (UK)
			{ Id: "Emma", Name: "Emma", Gender: "Female", LanguageCode: "en-GB", LanguageName: "English (UK)" },
			{ Id: "Arthur", Name: "Arthur", Gender: "Male", LanguageCode: "en-GB", LanguageName: "English (UK)" },
			
			// Spanish (US)
			{ Id: "Lupe", Name: "Lupe", Gender: "Female", LanguageCode: "es-US", LanguageName: "Spanish (US)" },
			{ Id: "Pedro", Name: "Pedro", Gender: "Male", LanguageCode: "es-US", LanguageName: "Spanish (US)" },
			
			// French
			{ Id: "Lea", Name: "Lea", Gender: "Female", LanguageCode: "fr-FR", LanguageName: "French" },
			{ Id: "Remi", Name: "Remi", Gender: "Male", LanguageCode: "fr-FR", LanguageName: "French" },
			
			// German
			{ Id: "Vicki", Name: "Vicki", Gender: "Female", LanguageCode: "de-DE", LanguageName: "German" },
			{ Id: "Daniel", Name: "Daniel", Gender: "Male", LanguageCode: "de-DE", LanguageName: "German" },
			
			// Italian
			{ Id: "Bianca", Name: "Bianca", Gender: "Female", LanguageCode: "it-IT", LanguageName: "Italian" },
			{ Id: "Adriano", Name: "Adriano", Gender: "Male", LanguageCode: "it-IT", LanguageName: "Italian" },
			
			// Portuguese (Brazil)
			{ Id: "Camila", Name: "Camila", Gender: "Female", LanguageCode: "pt-BR", LanguageName: "Portuguese (Brazil)" },
			{ Id: "Thiago", Name: "Thiago", Gender: "Male", LanguageCode: "pt-BR", LanguageName: "Portuguese (Brazil)" }
		];

		setVoices(curatedVoices);

		// Get distinct languages
		const uniqueLanguages = Array.from(
			new Map(
				curatedVoices.map((v) => [v.LanguageCode, v.LanguageName])
			).entries()
		).map(([code, name]) => ({ code, name }));

		setLanguages(uniqueLanguages);
		toast.success(`Loaded ${curatedVoices.length} reliable voices`);
	};

	const splitTextIntoChunks = (text, chunkSize = 2900) => {
		const chunks = [];
		for (let i = 0; i < text.length; i += chunkSize) {
			chunks.push(text.substring(i, i + chunkSize));
		}
		return chunks;
	};

	const generateChunkedAudio = async (chunkIndex = 0) => {
		if (chunkIndex >= textChunks.length) {
			toast.success("All audio chunks completed!");
			setIsChunkedMode(false);
			setCurrentChunkIndex(0);
			return;
		}

		setIsPending(true);
		const chunk = textChunks[chunkIndex];
		const selectedVoiceObj = voices.find(v => v.Id === selectedVoice);
		const voiceLanguageCode = selectedVoiceObj ? selectedVoiceObj.LanguageCode : "en-US";

		try {
			const synthResponse = await fetch(
				`${API_URL}/synthesize`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						text: chunk,
						voiceId: selectedVoice,
						languageCode: voiceLanguageCode
					}),
				}
			);

			if (!synthResponse.ok) {
				const errorData = await synthResponse.json();
				toast.error(errorData.error || "Failed to generate audio chunk");
				setIsPending(false);
				return;
			}

			const synthData = await synthResponse.json();
			setUrl(synthData.url);
			setCurrentChunkIndex(chunkIndex + 1);

			setCurrentAudio({
				id: Date.now(),
				url: synthData.url,
				text: chunk.substring(0, 100) + (chunk.length > 100 ? '...' : ''),
				voice: selectedVoiceObj?.Name || selectedVoice,
				language: selectedVoiceObj?.LanguageName || 'English',
				createdAt: new Date().toISOString(),
				fileName: synthData.file
			});

			toast.success(`Chunk ${chunkIndex + 1}/${textChunks.length} generated!`);
		} catch (error) {
			console.error("Error generating chunk:", error);
			toast.error("Failed to generate audio chunk");
		} finally {
			setIsPending(false);
		}
	};

	const saveAudio = () => {
		if (!currentAudio) {
			toast.error("No audio to save");
			return;
		}

		const newSavedAudios = [...savedAudios, currentAudio];
		setSavedAudios(newSavedAudios);
		localStorage.setItem('savedAudios', JSON.stringify(newSavedAudios));
		toast.success("Audio saved successfully!");
		navigate("/my-audio-files");
	};

	const deleteAudio = (id) => {
		const newSavedAudios = savedAudios.filter(audio => audio.id !== id);
		setSavedAudios(newSavedAudios);
		localStorage.setItem('savedAudios', JSON.stringify(newSavedAudios));
		toast.success("Audio deleted successfully!");
	};



    const value = {
			url,
			text,
			setText,
			extractedText,
			setExtractedText,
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
			savedAudios,
			currentAudio,
			saveAudio,
			deleteAudio,
			isChunkedMode,
			currentChunkIndex,
			textChunks,
			generateChunkedAudio,
		};
	return (
		<AudioContext.Provider value={value}>{children}</AudioContext.Provider>
	);
}

export default AudioProvider
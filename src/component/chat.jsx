import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Arrow from "../assets/arrow.png"
import Send from "../assets/send.png"
import { useState, useRef, useEffect } from "react"
import "../style/chat.css"


function Chat() {
    const { t } = useTranslation();
    const messages = [
        {
            id: 1,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 2,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 3,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 4,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 5,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 6,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 7,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 8,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 9,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 10,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 11,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 12,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 13,
            side: "right",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
        {
            id: 14,
            side: "left",
            text: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud.",
        },
    ];

    const inputRef = useRef(null);
    const [text, setText] = useState("")

    const [dataRender, setDataRender] = useState(messages)

    function handleSend() {
        const message = text.trim();

        if (!message) {
            inputRef.current?.focus();
            return;
        }

        const dumy = {
            id: Date.now(),
            side: "right",
            text: message
        }

        setDataRender(prev => [...prev, dumy])
        setText("")
        inputRef.current?.focus();
    }



    const chatBodyRef = useRef(null)

    useEffect(() => {
        const chat = chatBodyRef.current;

        if (chat) {
            chat.scrollTo({
                top: chat.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [dataRender])


    const navigate = useNavigate()
    function back() {
        navigate("/")
    }




    return (
        <div className="chat-container">
            <header className="chat-header">
                <img className="icon" src={Arrow} alt="" onClick={back} />

                <div className="chat-profile">
                    <div className="chat-avatar"></div>
                    <h2 className="chat-name">B - Mart</h2>
                </div>
            </header>
            <main className="chat-body" ref={chatBodyRef}>
                {(dataRender.length > 0 ? dataRender : messages).map((msg) => (
                    <div
                        key={msg.id}
                        className={`chat-bubble ${msg.side === "left" ? "left" : "right"}`}
                    >
                        {msg.text}
                    </div>
                ))}
            </main>
            <footer className="chat-footer">
                <button className="chat-add">＋</button>

                <input
                    ref={inputRef}
                    type="text"
                    placeholder={t("chat.writeMessage")}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSend();
                        }
                    }}
                    className="chat-input"
                />

                <button className="chat-send" onClick={handleSend}>
                    <img src={Send} alt="" />
                </button>
            </footer>

        </div>
    );
}

export default Chat
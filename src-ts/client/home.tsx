import { useState , useEffect }  from 'react';
import { marked } from 'marked';
import React, { useState, useRef, useEffect } from 'react';
import {Link } from 'react-router-dom';

import { 
  Menu, ChevronDown, Minus, Square, X, 
  ChevronRight, Plus, Columns, 
  Layout, GitBranch, Users, Check, 
  Zap, FileCode, Bug
} from 'lucide-react';

type Message = {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  hidePrefix?: boolean;
};

const INITIAL_MESSAGES: Message[] = [
  /*
  {
    id: '1',
    sender: 'ai',
    hidePrefix: true,
    text: `- 執権政治: 北条氏が実権を握り、将軍を補佐\n\n**3. 重要な出来事**\n- 承久の乱 (1221年): 後鳥羽上皇が幕府打倒を試みるも失敗\n- モンゴル襲来 (1274年・1281年): 元寇への対応で幕府の負担増大\n- 御成敗式目 (1232年): 武士の規範となる法典の制定\n\n**4. 文化・社会**\n- 武士の価値観 (質素・剛健) が台頭\n- 仏教の発展: 禅宗・浄土宗・日蓮宗など新仏教の普及\n- 文化では「鎌倉彫」や「金沢文庫」などの特徴が見られる\n\n**5. 滅亡**\n- 元寇後の経済的疲弊や御家人の不満増大\n- 1333年、後醍醐天皇の建武の新政と足利尊氏の離反により鎌倉幕府は滅亡\n\n何か特定の側面についてさらに詳しく知りたい場合は、お知らせください。`
  },
  {
    id: '2',
    sender: 'user',
    text: 'こんにちは'
  },
  */
  {
    id: '3',
    sender: 'ai',
    text: 'Welcome ! \n何かお手伝いできることはありますか？\n気軽に質問してくださいね'
  }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    let inText = inputValue.trim();
    setIsLoading(true);

    const newUserMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue.trim()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');

    setTimeout(() => {
      try{ 
        setIsLoading(true);
        const newTodo: Todo = {
          query: inText.trim(),
        };
        const sendData = {
          action: "search",
          data: JSON.stringify(newTodo)
        }  
        console.log(sendData)
        const sendJson = JSON.stringify(sendData)    
        if (window.chrome && window.chrome.webview) {
          const eventHandler = (event) => {
            const resp = event.data;
            console.log("resp=" + resp)
            if(resp){
              const target = JSON.parse(resp)
              console.log(target)
              //const targetHtml = marked.parse(target.data);
              const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: target.data
              };
              setMessages(prev => [...prev, aiResponse]);
            }
            window.chrome.webview.removeEventListener('message', eventHandler);
            setIsLoading(false);        
          }
          window.chrome.webview.addEventListener('message', eventHandler);
          window.chrome.webview.postMessage(sendJson);        
        }
      } catch(e){
        console.error(e);
      }

    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#f8f9fa] font-sans overflow-hidden text-gray-800">
      {/* Title Bar text-xs bg-[#e5e5e5]*/}
      <div className="h-10 bg-gray-100 flex items-center justify-between px-3  text-gray-700 select-none">
        <div className="flex items-center gap-3">
          <Menu size={24} className="text-gray-600" />
          <Link to="/"><span className="font-bold">[ Chat ]</span>
          </Link>
          <Link to="/history"><span className="font-bold">[ History ]</span>
          </Link>
          <Link to="/about"><span className="font-bold">[ About ]</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 cursor-pointer hover:bg-gray-300 px-2 py-1 rounded transition-colors">
          </div>
          <div className="flex items-center gap-4 ml-2 text-gray-600">
            <Minus size={16} className="hover:text-gray-900 cursor-pointer" />
            <Square size={14} className="hover:text-gray-900 cursor-pointer" />
            <X size={16} className="hover:text-gray-900 cursor-pointer" />
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto bg-[#f8f9fa] p-4 md:p-6 flex flex-col items-center">
        <div className="w-full max-w-5xl flex flex-col gap-4">
          {messages.map((msg) => (
            <div key={msg.id} className="w-full">
              {msg.sender === 'user' ? (
                <div className="bg-[#3b82f6] text-white p-4 text-[15px] leading-relaxed">
                  {msg.text}
                </div>
              ) : (
                <div className="border border-gray-400 p-4 text-gray-800 bg-[#f8f9fa] whitespace-pre-wrap leading-relaxed text-[15px]">
                  {!msg.hidePrefix && (
                    <div className="text-[#0d9488] font-bold text-base mb-1">AI:</div>
                  )}
                  {/* <div>{msg.text}</div> */}
                  <div dangerouslySetInnerHTML={{ __html: msg.text }} />
                </div>
              )}
            </div>
          ))}
          <div>
            {isLoading ? (
              <div 
              className="animate-spin rounded-full h-8 w-8 mx-4 border-t-4 border-b-4 border-blue-500">
              </div>
            ): null}
          </div>          
          {/* Input Area */}
          <div className="border border-gray-400 p-4 bg-[#f8f9fa] mt-2 focus-within:border-blue-500 transition-colors">
            <div className="flex items-center">
              <span className="text-[#0d9488] font-bold text-[15px] mr-2">Input:</span>
              <input 
                type="text" 
                className="flex-1 outline-none bg-transparent font-mono text-[15px] text-gray-800 placeholder-gray-400"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="hello"
                autoFocus
              />
            </div>
            <div className="text-gray-500 text-sm mt-2 font-mono">Type your text and press Enter:</div>
          </div>
          <div ref={chatEndRef} className="h-4" />
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="h-8 bg-[#e5e5e5] flex items-center justify-between px-3 text-gray-500 select-none">
        <div className="flex items-center gap-4">
          <Layout size={14} className="hover:text-gray-800 cursor-pointer" />
          <GitBranch size={14} className="hover:text-gray-800 cursor-pointer" />
          <Users size={14} className="hover:text-gray-800 cursor-pointer" />
          <Check size={14} className="hover:text-gray-800 cursor-pointer" />
        </div>
        <div className="flex items-center gap-4">
          <FileCode size={14} className="hover:text-gray-800 cursor-pointer" />
          <Zap size={14} className="hover:text-gray-800 cursor-pointer" />
          <Bug size={14} className="hover:text-gray-800 cursor-pointer" />
        </div>
      </div>
    </div>
  );
}

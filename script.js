const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const downloadBtn = document.getElementById('download-btn');

let chatMemory = [];

// Substitua pelo seu token Hugging Face
const HF_API_KEY = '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';
const MODEL_URL = 'https://api-inference.huggingface.co/models/gpt2';

// Envia mensagem do usuário
sendBtn.addEventListener('click', () => {
    const message = userInput.value.trim();
    if(!message) return;

    appendMessage(message, 'user-msg');
    userInput.value = '';
    chatMemory.push({role: 'user', content: message});
    getAIResponse(message);
});

// Exibe mensagens no chat
function appendMessage(message, className){
    const msgDiv = document.createElement('div');
    msgDiv.className = className;
    msgDiv.textContent = message;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Lê mensagens em voz alta
function speakText(text){
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'pt-BR';
    utter.rate = 1;
    utter.pitch = 1;
    speechSynthesis.speak(utter);
}

// Baixar projeto completo em arquivos separados
downloadBtn.addEventListener('click', () => {
    const aiMessages = chatMemory.filter(msg => msg.role === 'ai');
    if(aiMessages.length === 0) {
        alert("Nenhum código gerado ainda!");
        return;
    }

    let htmlContent = '', cssContent = '', jsContent = '';
    aiMessages.forEach(msg => {
        const content = msg.content;
        if(content.includes('<html') || content.includes('<!DOCTYPE')){
            htmlContent += content + '\n';
        } else if(content.includes('{') && content.includes('}') && (content.includes('color') || content.includes('background'))){
            cssContent += content + '\n';
        } else {
            jsContent += content + '\n';
        }
    });

    function downloadFile(filename, content){
        const blob = new Blob([content], {type: 'text/plain'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
    }

    downloadFile('index.html', htmlContent);
    downloadFile('style.css', cssContent);
    downloadFile('script.js', jsContent);
});

// Função principal que chama a IA
async function getAIResponse(message){
    appendMessage('MARCOS HCJS AI está pensando...', 'bot-msg');

    const context = chatMemory.map(msg => `${msg.role === 'user' ? "Usuário" : "IA"}: ${msg.content}`).join('\n');

    try {
        const response = await fetch(MODEL_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${HF_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ inputs: `Responda como especialista em HTML, CSS e JS. Gere códigos separados e claros.\n${context}\nIA:` })
        });

        const data = await response.json();
        chatBox.lastChild.remove();

        let aiMessage = '';
        if(data.hasOwnProperty('error')){
            aiMessage = 'Erro ao conectar com a IA.';
        } else if(Array.isArray(data) && data[0].generated_text){
            aiMessage = data[0].generated_text.replace(context, '').trim();
        } else {
            aiMessage = JSON.stringify(data);
        }

        chatMemory.push({role: 'ai', content: aiMessage});
        appendMessage(aiMessage, 'bot-msg');
        speakText(aiMessage);
    } catch (error){
        chatBox.lastChild.remove();
        appendMessage('Erro de conexão ou na API.', 'bot-msg');
        console.error(error);
    }
}


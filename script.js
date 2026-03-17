document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. VARIABLES
    // ==========================================
    const waChat = document.getElementById("waChat");
    const chatBody = document.querySelector(".wa-body");
    const chatOptions = document.getElementById("chatOptions");
    const userInput = document.getElementById("waUserData");
    const sendBtn = document.getElementById("waSendBtn");
    const waButton = document.getElementById("waButton"); 
    const waIcon = waButton ? waButton.querySelector("i") : null; 
    const waClose = document.getElementById("waClose"); 

    let step = 1; 
    let chatIniciado = false;
    let userData = { nombre: "", telefono: "" };
    let fallbackCount = 0; 
    let lastInput = "";

    const faqData = [
        { q: "¿Qué incluyen los planes?", keywords: ["plan", "incluye", "precio", "costo"], a: "Nuestros planes incluyen diseño web, hosting y un chatbot como éste.", hidden: false },
        { q: "¿Cuál es el tiempo de entrega?", keywords: ["tiempo", "entrega", "demora"], a: "El tiempo estimado es de 7 a 15 días hábiles.", hidden: false },
        { q: "¿Porqué los planes son mensuales?", keywords: ["mensual", "pago", "mantenimiento"], a: "Los planes son mensuales porque ofrecemos un servicio de mantenimiento continuo.", hidden: false },
        { q: "Un solo pago", keywords: [ "un pago","web", "desarrollo", "único"], a: "Ofrecemos la opción de un pago único sólo por desarrollo de sitio web.", hidden: true },
        { q: "Ubicación", keywords: ["donde", "ubicacion", "oficina", "ciudad", "cali"], a: "Estamos en Cali, pero atendemos a todo el país de forma remota.", hidden: true },
        { q: "Teléfono de contacto", keywords: ["telefono", "contacto"], a: "Puedes llamar al 📲 300 286 8448 o escribirnos al WhatsApp.", hidden: true },
        { q: "Lenguaje", keywords: ["tonto", "idiota", "stupido", "bobo"], a: "Por favor modera tu lenguaje 😊", hidden: true },
        { q: "Contacto Humano", keywords: ["asesor", "humano", "persona"], a: "Claro, un asesor se unirá pronto o te llamará al número indicado.", hidden: true }
    ];

    // =============================================
    // 2. FUNCIÓN: MÁSCARA DE TELÉFONO (PLACEHOLDER)
    // =============================================
    const formatPhoneNumber = (value) => {
        if (!value) return value;
        const phoneNumber = value.replace(/[^\d]/g, ''); // Solo números
        const phoneNumberLength = phoneNumber.length;
        if (phoneNumberLength < 4) return phoneNumber;
        if (phoneNumberLength < 7) {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
        }
        return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
    };

    // Escuchar el tipeo para aplicar el formato solo en el paso del teléfono
    userInput.addEventListener('input', (e) => {
        if (step === 2) {
            e.target.value = formatPhoneNumber(e.target.value);
        }
    });

    // ==========================================
    // 3. FUNCIÓN: SIMULAR ESCRITURA
    // ==========================================
    const showTyping = (callback) => {
        const typingDiv = document.createElement("div");
        typingDiv.className = "wa-message bot typing-indicator";
        typingDiv.innerHTML = "<span></span><span></span><span></span>";
        chatBody.appendChild(typingDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
        const time = Math.floor(Math.random() * 800) + 1000;
        setTimeout(() => {
            typingDiv.remove();
            callback();
        }, time);
    };

    // ==========================================
    // 4. FUNCIÓN: TEXTO DINÁMICO HERO Y MENÚ
    // ==========================================
    const wordElement = document.getElementById('changing-word');
    if (wordElement) {
        const words = ["restaurantes", "abogados", "médicos", "pymes", "emprendedores"];
        let currentIndex = 0;
        setInterval(() => {
            wordElement.classList.add('fade-out');
            setTimeout(() => {
                currentIndex = (currentIndex + 1) % words.length;
                wordElement.textContent = words[currentIndex];
                wordElement.classList.remove('fade-out');
            }, 400); 
        }, 2500);
    }

    const menu = document.querySelector('#mobile-menu');
    const nav = document.querySelector('#nav-menu');
    const navLinks = document.querySelectorAll('#nav-menu a');
    if (menu && nav) {
        menu.onclick = () => { menu.classList.toggle('is-active'); nav.classList.toggle('active'); };
        navLinks.forEach(link => { link.onclick = () => { menu.classList.remove('is-active'); nav.classList.remove('active'); }; });
    }

    // ==========================================
    // 5. LÓGICA DEL CHAT
    // ==========================================
    const addMsg = (txt, type) => {
        if (!chatBody) return;
        const d = document.createElement("div");
        d.className = `wa-message ${type}`; 
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        d.innerHTML = `${txt.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}<span style="display:block; font-size:10px; text-align:right; opacity:0.5; margin-top:5px;">${time}</span>`;
        chatBody.appendChild(d);
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const renderFAQ = () => {
        if (!chatOptions) return;
        chatOptions.innerHTML = "";
        faqData.filter(item => !item.hidden).forEach(item => {
            const btn = document.createElement("button");
            btn.className = "opt-btn";
            btn.innerText = item.q;
            btn.onclick = () => { addMsg(item.q, "user"); showTyping(() => addMsg(item.a, "bot")); };
            chatOptions.appendChild(btn);
        });
    };

    const iniciarBienvenida = () => {
        if (!chatIniciado) {
            showTyping(() => addMsg("¡Hola! Soy tu asistente virtual, Belujo. ¿Cómo te llamas?", "bot"));
            chatIniciado = true;
        }
    };

    const processInput = () => {
        const val = userInput.value.trim();
        if (!val) return;

        if (val.toLowerCase() === lastInput.toLowerCase()) fallbackCount++;
        else fallbackCount = 0;
        lastInput = val;

        if (step === 1) { // PASO NOMBRE -> PASO TELÉFONO
            if (val.length < 3) { addMsg("Por favor, ingresa un nombre válido.", "bot"); return; }
            userData.nombre = val;
            addMsg(val, "user");
            userInput.value = "";
            userInput.placeholder = "(000) 000-0000"; // AYUDA VISUAL
            step = 2;
            showTyping(() => addMsg(`Mucho gusto **${userData.nombre}**. ¿A qué número móvil te contactamos?`, "bot"));
            
        } else if (step === 2) { // PROCESAR TELÉFONO
            const digits = val.replace(/[^\d]/g, ""); // Extraer solo números para validar
            if (digits.length < 7) {
                addMsg("Ese número parece muy corto. Intenta de nuevo.", "bot");
                return;
            }
            userData.telefono = val; // Guardamos el número ya formateado
            addMsg(val, "user");
            userInput.value = "";
            userInput.placeholder = "Escribe aquí..."; // RESTAURAR PLACEHOLDER
            step = 3;
            showTyping(() => {
                addMsg(`¡Perfecto! Te llamaremos al **${userData.telefono}**.`, "bot");
                setTimeout(() => { addMsg("¿En qué más puedo ayudarte? Elige una opción:", "bot"); renderFAQ(); }, 1000);
            });

        } else if (step === 3) {
            addMsg(val, "user");
            userInput.value = "";
            const textoLimpio = val.toLowerCase();
            const match = faqData.find(item => item.keywords.some(k => textoLimpio.includes(k.toLowerCase())));

            showTyping(() => {
                if (fallbackCount >= 1) {
                    addMsg("Veo que sigues con dudas 🤔. ¿Te gustaría hablar directamente con un asesor humano?", "bot");
                    fallbackCount = 0;
                } else if (match) { addMsg(match.a, "bot"); }
                else { addMsg("No tengo la respuesta exacta 🤷🏻, pero puedes hablar con un asesor dando clic al botón abajo ⬇️", "bot"); }
            });
        }
    };

    const closeChat = () => { waChat.style.display = "none"; if (waIcon) waIcon.className = "fa-brands fa-whatsapp"; };
    const openChat = () => { waChat.style.display = "flex"; if (waIcon) waIcon.className = "fa-solid fa-xmark"; if (!chatIniciado) setTimeout(iniciarBienvenida, 400); };

    if (waButton) waButton.onclick = () => waChat.style.display === "flex" ? closeChat() : openChat();
    if (waClose) waClose.onclick = closeChat;
    if (sendBtn) sendBtn.onclick = processInput;
    if (userInput) userInput.onkeypress = (e) => { if (e.key === "Enter") { e.preventDefault(); processInput(); } };

    setTimeout(() => { if (waChat && waChat.style.display !== "flex" && !chatIniciado) openChat(); }, 5000);
});

/**
 * CREANOVA CONNECT - PERFORMANCE & ACCESSIBILITY BOOSTER
 */
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. OPTIMIZACIÓN DE CARGA DE IMÁGENES (Lazy Loading Nativo)
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        if (!img.getAttribute('loading')) {
            img.setAttribute('loading', 'lazy');
        }
        // Accesibilidad: Asegurar que ninguna imagen rompa el lector de pantalla
        if (!img.getAttribute('alt')) {
            img.setAttribute('alt', 'Imagen de Creanova Connect');
            console.warn('Accesibilidad: Se añadió alt genérico a:', img);
        }
    });

    // 2. MEJORA DE ACCESIBILIDAD PARA EL MENÚ Y BOTONES
    const buttons = document.querySelectorAll('button, .btn-primary, .btn-whatsapp, .opt-btn');
    buttons.forEach(btn => {
        if (!btn.getAttribute('aria-label')) {
            const text = btn.innerText || "Botón de interacción";
            btn.setAttribute('aria-label', text);
        }
    });

    // 3. DETECTOR DE CONEXIÓN LENTA
    // Si la conexión es lenta (2g), evitamos animaciones pesadas
    if (navigator.connection && (navigator.connection.effectiveType === '2g' || navigator.connection.saveData)) {
        document.body.classList.add('reduce-motion');
        console.log('Modo ahorro de datos activo: Animaciones reducidas.');
    }

    // 4. RENDIMIENTO: DEFER DE SCRIPTS NO CRÍTICOS
    // Si tienes scripts de terceros (como píxeles de Facebook o analytics),
    // podrías retrasarlos hasta que la página esté totalmente cargada.
    window.addEventListener('load', () => {
        // Aquí puedes cargar scripts pesados que no afectan la visual inicial
        console.log('Página totalmente cargada: Optimizando recursos secundarios.');
    });
});
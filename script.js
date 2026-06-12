// Clase para manejar los nodos en la estructura de árbol
class MusicNode {
    constructor(id, type, parent = null) {
        this.id = id;          // Identificador único
        this.type = type;      // Tipo de nodo (composition, row, cell)
        this.parent = parent;  // Nodo padre
        this.children = [];    // Nodos hijos
        this.active = false;   // Estado de activación (para celdas)
        this.data = {};        // Datos adicionales
    }

    // Añadir un nodo hijo
    addChild(child) {
        this.children.push(child);
        child.parent = this;
        return child;
    }

    // Eliminar un nodo hijo
    removeChild(childId) {
        const index = this.children.findIndex(child => child.id === childId);
        if (index !== -1) {
            const removedChild = this.children.splice(index, 1)[0];
            removedChild.parent = null;
            return removedChild;
        }
        return null;
    }

    // Encontrar un nodo por ID (búsqueda en profundidad)
    findNode(id) {
        if (this.id === id) return this;
        
        for (const child of this.children) {
            const found = child.findNode(id);
            if (found) return found;
        }
        
        return null;
    }

    // Métodos específicos para nodos de celda
    toggleActive() {
        if (this.type === 'cell') {
            this.active = !this.active;
            return this.active;
        }
        return false;
    }
}

// Clase para manejar los sonidos de cada categoría
class SoundKit {
    constructor() {
        // Inicializar el contexto de audio
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioContext();
        
        // Definir los kits de sonido por categoría
        this.soundKits = {
            // Sonidos de batería (kick, snare, hi-hat, etc.)
            drums: [
                { name: "Kick", frequency: 60, attack: 0.01, decay: 0.2, type: "sine", volume: 1.0, filter: 100 },
                { name: "Snare", frequency: 200, attack: 0.01, decay: 0.15, type: "triangle", volume: 0.8, filter: 800 },
                { name: "Hi-Hat", frequency: 800, attack: 0.001, decay: 0.1, type: "highpass", volume: 0.6, filter: 8000 },
                { name: "Clap", frequency: 300, attack: 0.01, decay: 0.2, type: "noise", volume: 0.7, filter: 1000 },
                { name: "Tom", frequency: 150, attack: 0.01, decay: 0.3, type: "triangle", volume: 0.8, filter: 300 },
                { name: "Rim", frequency: 400, attack: 0.001, decay: 0.1, type: "square", volume: 0.6, filter: 1500 },
                { name: "Crash", frequency: 1000, attack: 0.01, decay: 0.6, type: "noise", volume: 0.6, filter: 3000 },
                { name: "Shaker", frequency: 1500, attack: 0.01, decay: 0.2, type: "noise", volume: 0.5, filter: 5000 },
                { name: "Kick 2", frequency: 50, attack: 0.01, decay: 0.3, type: "sine", volume: 1.0, filter: 80 },
                { name: "Snare 2", frequency: 250, attack: 0.01, decay: 0.2, type: "noise", volume: 0.8, filter: 900 },
                { name: "Hi-Hat 2", frequency: 900, attack: 0.001, decay: 0.08, type: "highpass", volume: 0.5, filter: 9000 },
                { name: "Perc", frequency: 350, attack: 0.01, decay: 0.1, type: "triangle", volume: 0.7, filter: 1200 },
                { name: "Low Tom", frequency: 90, attack: 0.01, decay: 0.4, type: "triangle", volume: 0.9, filter: 200 },
                { name: "Ride", frequency: 1200, attack: 0.01, decay: 0.7, type: "triangle", volume: 0.5, filter: 3500 },
                { name: "Tambourine", frequency: 1700, attack: 0.01, decay: 0.3, type: "noise", volume: 0.5, filter: 7000 },
                { name: "Cowbell", frequency: 800, attack: 0.01, decay: 0.5, type: "square", volume: 0.6, filter: 1700 }
            ]
        };
        
        // Categoría activa por defecto
        this.currentCategory = "drums";
    }
    
    /**
     * Cambia la categoría de sonido actual
     * @param {string} category - La categoría a activar (drums)
     */
    setCategory(category) {
        if (category === "drums") {
            this.currentCategory = category;
            return true;
        }
        return false;
    }
    
    /**
     * Obtiene la lista de sonidos para la categoría actual
     * @returns {Array} - Lista de objetos de sonido
     */
    getCurrentSounds() {
        return this.soundKits[this.currentCategory];
    }
    
    /**
     * Reproduce un sonido específico
     * @param {number} index - Índice del sonido en la categoría actual
     * @returns {Object} - Información del sonido reproducido
     */
    playSound(index) {
        // Asegurarse de que el contexto de audio esté activo
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        const sounds = this.soundKits[this.currentCategory];
        
        if (index >= sounds.length) {
            index = index % sounds.length;
        }
        
        const sound = sounds[index];
        
        // Crear oscilador y nodos necesarios
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = 0;
        
        let oscillator;
        
        if (sound.type === "noise") {
            // Crear ruido blanco para sonidos de tipo "noise"
            const bufferSize = 2 * this.audioContext.sampleRate;
            const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            
            oscillator = this.audioContext.createBufferSource();
            oscillator.buffer = noiseBuffer;
        } else {
            // Crear oscilador normal para otros tipos
            oscillator = this.audioContext.createOscillator();
            oscillator.type = sound.type === "highpass" ? "sine" : sound.type;
            oscillator.frequency.value = sound.frequency;
            
            // Aplicar barrido de frecuencia (sweep) si está especificado
            if (sound.sweep) {
                const startFreq = sound.sweepDown ? sound.frequency * 2 : sound.frequency;
                const endFreq = sound.sweepDown ? sound.frequency / 2 : sound.frequency * 2;
                
                oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    endFreq, 
                    this.audioContext.currentTime + sound.decay
                );
            }
        }
        
        // Crear filtro
        const filter = this.audioContext.createBiquadFilter();
        filter.type = sound.type === "highpass" ? "highpass" : "lowpass";
        filter.frequency.value = sound.filter;
        
        // Conectar: oscilador -> filtro -> ganancia -> salida
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Configurar envolvente ADSR (simplificada a ataque y decaimiento)
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(sound.volume, now + sound.attack);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + sound.attack + sound.decay);
        
        // Iniciar y detener
        oscillator.start(now);
        oscillator.stop(now + sound.attack + sound.decay + 0.1);
        
        return sound;
    }
}

/**
 * Clase principal para la aplicación de DrumPad
 */
class DrumPadApp {
    constructor() {
        // Instanciar el kit de sonidos
        this.soundKit = new SoundKit();
        
        // Crear el nodo raíz
        this.root = new MusicNode('composition', 'composition');
        
        // Estado de la aplicación
        this.isPlaying = false;
        this.currentStep = 0;
        this.tempo = 120;
        this.intervalId = null;
        
        // Elementos DOM
        this.padGrid = document.getElementById('pad-grid');
        this.pads = document.querySelectorAll('.pad');
        this.playButton = document.getElementById('play-button');
        this.stopButton = document.getElementById('stop-button');
        this.clearButton = document.getElementById('clear-button');
        this.tempoSlider = document.getElementById('tempo');
        this.tempoValue = document.getElementById('tempo-value');
        this.messageEl = document.getElementById('message');
        this.visualizer = document.getElementById('visualizer');
        this.saveForm = document.getElementById('save-form');
        
        // Inicializar la aplicación
        this.initializeVisualizer();
        this.setupEventListeners();
        this.createPattern();
        
        // Inicializar audio con clic en el documento
        document.body.addEventListener('click', () => {
            this.soundKit.audioContext.resume();
        }, { once: true });
    }
    
    /**
     * Inicializa el visualizador de audio
     */
    initializeVisualizer() {
        // Limpiar visualizador actual
        this.visualizer.innerHTML = '';
        
        // Crear 16 barras para el visualizador (4x4)
        for (let i = 0; i < 16; i++) {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = '0%';
            this.visualizer.appendChild(bar);
        }
    }
    
    /**
     * Configura todos los event listeners de la aplicación
     */
    setupEventListeners() {
        // Agregar event listeners a los pads
        this.pads.forEach(pad => {
            pad.addEventListener('click', (e) => {
                // Toggle pad active state
                const isActive = pad.dataset.active === "true";
                pad.dataset.active = isActive ? "false" : "true";
                pad.classList.toggle('active', !isActive);
                
                // Play sound only when activating
                if (!isActive) {
                    const index = parseInt(pad.dataset.index);
                    this.playPad(index);
                }
            });
        });
        
        // Botón de reproducción/pausa
        this.playButton.addEventListener('click', () => {
            if (this.isPlaying) {
                this.stop();
            } else {
                this.play();
            }
        });
        
        // Botón de detener
        this.stopButton.addEventListener('click', () => {
            this.stop();
        });
        
        // Botón de limpiar
        this.clearButton.addEventListener('click', () => {
            this.clearPattern();
        });
        
        // Control de tempo
        this.tempoSlider.addEventListener('input', (e) => {
            this.tempo = parseInt(e.target.value);
            this.tempoValue.textContent = `${this.tempo} BPM`;
            
            // Si está reproduciendo, reiniciar con el nuevo tempo
            if (this.isPlaying) {
                this.stop();
                this.play();
            }
        });
        
        // Formulario de guardado
        this.saveForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit(e);
        });
        
        // Eventos de teclado - eliminados para usar solo ratón
    }
    
    /**
     * Reproduce un pad específico
     * @param {number} index - Índice del pad a reproducir
     * @param {boolean} skipVisualizer - Si se debe omitir la animación del visualizador
     */
    playPad(index, skipVisualizer = false) {
        // Reproducir el sonido
        const sound = this.soundKit.playSound(index);
        
        // Buscar el pad correcto para animar
        const padSelector = `.pad[data-index="${index}"]`;
        const padElement = document.querySelector(padSelector);
        
        if (padElement) {
            // Animar el pad
            this.animatePad(padElement);
        }
        
        return sound;
    }
    
    /**
     * Anima un pad al reproducirse
     * @param {HTMLElement} padElement - Elemento DOM del pad
     */
    animatePad(padElement) {
        // Agregar clase para animar
        padElement.classList.add('playing');
        
        // Quitar clase después de la animación
        setTimeout(() => {
            padElement.classList.remove('playing');
        }, 200);
    }
    
    /**
     * Anima el visualizador para un paso específico
     * @param {number} column - La columna actual (0-3)
     */
    animateStepVisualizer(column) {
        const bars = this.visualizer.children;
        const barCount = bars.length;
        
        // Resetear todas las barras
        for (let i = 0; i < barCount; i++) {
            bars[i].style.height = '10%';
            bars[i].style.backgroundColor = '';
        }
        
        // Destacar las barras correspondientes a la columna actual
        for (let i = 0; i < barCount; i++) {
            // Determinar si la barra corresponde a la columna actual
            if (i % 4 === column) {
                // Altura base
                let height = 50 + Math.random() * 50;
                
                // Aplicar altura
                bars[i].style.height = `${height}%`;
                
                // Color basado en la altura
                const hue = 200 + (column * 60);
                bars[i].style.backgroundColor = `hsl(${hue}, 80%, 60%)`;
            }
        }
    }
    
    /**
     * Crea un patrón de secuenciador vacío
     */
    createPattern() {
        this.currentPattern = [];
    }
    
    /**
     * Limpia el patrón actual
     */
    clearPattern() {
        // Desactivar todos los pads
        this.pads.forEach(pad => {
            pad.dataset.active = "false";
            pad.classList.remove('active');
        });
        
        this.currentPattern = [];
        this.showMessage("Patrón limpiado");
    }
    
    /**
     * Inicia la reproducción del secuenciador
     */
    play() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        this.playButton.textContent = 'Pausar';
        
        // Calcular intervalo basado en tempo (BPM)
        const interval = (60 / this.tempo) * 1000 / 4; // Compás 4/4
        
        // Iniciar secuenciador
        this.currentStep = 0;
        
        // Función para ejecutar cada paso
        const stepFunction = () => {
            // Determinar qué columna estamos reproduciendo (0-3)
            const column = this.currentStep % 4;
            
            // Recorrer las filas (4 filas en total)
            for (let row = 0; row < 4; row++) {
                // Calcular el índice del pad (fila * 4 + columna)
                const padIndex = row * 4 + column;
                
                // Obtener el pad
                const pad = document.querySelector(`.pad[data-index="${padIndex}"]`);
                
                // Si el pad existe, está activo y visible, reproducirlo
                if (pad && pad.dataset.active === "true") {
                    this.playPad(padIndex, true);
                    this.animatePad(pad);
                }
            }
            
            // Animar el visualizador para el paso actual
            this.animateStepVisualizer(column);
            
            // Incrementar el paso
            this.currentStep++;
        };
        
        // Ejecutar inmediatamente y luego a intervalos
        stepFunction();
        this.intervalId = setInterval(stepFunction, interval);
    }
    
    /**
     * Detiene la reproducción
     */
    stop() {
        if (!this.isPlaying) return;
        
        this.isPlaying = false;
        this.playButton.textContent = 'Reproducir';
        
        // Detener el intervalo
        clearInterval(this.intervalId);
    }
    
    /**
     * Maneja el envío del formulario de guardado
     * @param {Event} e - Evento de submit
     */
    handleFormSubmit(e) {
        const formData = new FormData(this.saveForm);
        const formDataObj = {};
        
        // Convertir FormData a objeto
        for (const [key, value] of formData.entries()) {
            formDataObj[key] = value;
        }
        
        // Capturar el estado de los pads activos
        const activePads = [];
        this.pads.forEach(pad => {
            if (pad.dataset.active === "true") {
                activePads.push({
                    index: parseInt(pad.dataset.index)
                });
            }
        });
        
        // Incluir información de pads activos en los datos guardados
        formDataObj.activePads = activePads;
        formDataObj.tempo = this.tempo;
        
        // En una aplicación real, aquí se enviaría a un servidor
        console.log('Beat guardado:', formDataObj);
        
        // Mostrar mensaje de éxito
        this.showMessage(`Beat "${formDataObj['beat-name']}" guardado correctamente`);
        
        // Limpiar formulario
        this.saveForm.reset();
    }
    
    /**
     * Muestra un mensaje temporal
     * @param {string} text - Texto del mensaje
     */
    showMessage(text) {
        this.messageEl.textContent = text;
        this.messageEl.classList.add('show');
        
        setTimeout(() => {
            this.messageEl.classList.remove('show');
        }, 3000);
    }
    
    /**
     * Obtiene el nombre descriptivo de una categoría
     * @param {string} category - Nombre de la categoría
     * @returns {string} - Nombre descriptivo
     */
    getCategoryName(category) {
        return "Batería";
    }
}

// Iniciar la aplicación cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    const app = new DrumPadApp();
});
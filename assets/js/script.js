const createBtn = document.getElementById('create');
const notesContainer = document.getElementById('notes-container');
const searchText = document.getElementById('search-text');
const searchDate = document.getElementById('search-date');
const clearBtn = document.getElementById('clear-filter');
const noteCounter = document.getElementById('note-counter');

// Paleta de cores para os post-its
const colors = ["#f7e98d", "#ffcfdf", "#cfebff", "#d0f4de", "#e2cfea"];

// Áudio de papel amassado (link atualizado para maior compatibilidade)
const trashSound = new Audio('https://www.fesliyanstudios.com/play-mp3/6653');

// 1. Carregar notas ao iniciar a página
window.addEventListener('DOMContentLoaded', () => {
    const savedNotes = JSON.parse(localStorage.getItem('notes-final') || '[]');
    renderNotes(savedNotes);
});

// 2. Função para atualizar o contador de notas na barra de busca
function updateCounter() {
    const total = document.querySelectorAll('.note').length;
    if (noteCounter) {
        noteCounter.innerText = `Notas: ${total}`;
    }
}

// 3. Função para criar e adicionar a nota ao navegador
function addNoteToDOM(text = "", color = "", date = "") {
    const creationDate = date || new Date().toISOString().split('T')[0];
    const noteColor = color || colors[Math.floor(Math.random() * colors.length)];

    const noteEl = document.createElement('div');
    noteEl.classList.add('note');
    noteEl.style.backgroundColor = noteColor;

    // Criar botão de lixeira (apenas visível no hover)
    const delBtn = document.createElement('div');
    delBtn.classList.add('delete-note');
    delBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
    
    delBtn.onclick = (e) => {
        e.stopPropagation();
        if(confirm("Deseja apagar esta nota?")) {
            // Tocar som de papel amassado
            trashSound.currentTime = 0; 
            trashSound.play().catch(err => console.log("Áudio aguardando interação do usuário."));

            // Animação de saída
            noteEl.style.transform = "scale(0) rotate(15deg)";
            noteEl.style.opacity = "0";
            
            setTimeout(() => {
                noteEl.remove();
                updateStorage();
                updateCounter();
            }, 300);
        }
    };

    // Área de texto editável
    const textDiv = document.createElement('div');
    textDiv.classList.add('note-text');
    textDiv.contentEditable = true;
    textDiv.innerText = text;

    // Etiqueta com a data de criação
    const dateTag = document.createElement('span');
    dateTag.classList.add('date-tag');
    dateTag.innerText = creationDate.split('-').reverse().join('/');

    // Montar o elemento
    noteEl.appendChild(delBtn);
    noteEl.appendChild(textDiv);
    noteEl.appendChild(dateTag);

    // Salvar sempre que houver digitação
    textDiv.addEventListener('input', updateStorage);
    
    // Adicionar ao container na tela
    notesContainer.appendChild(noteEl);
    
    updateCounter();
    
    // Focar automaticamente se for uma nota nova
    if(text === "") {
        setTimeout(() => textDiv.focus(), 100);
    }
}

// 4. Salvar todas as notas no LocalStorage
function updateStorage() {
    const allNotes = document.querySelectorAll('.note');
    const notesArray = Array.from(allNotes).map(note => {
        const textElement = note.querySelector('.note-text');
        const dateElement = note.querySelector('.date-tag');
        return {
            text: textElement.innerText,
            color: note.style.backgroundColor,
            date: dateElement.innerText.split('/').reverse().join('-')
        };
    });
    localStorage.setItem('notes-final', JSON.stringify(notesArray));
}

// 5. Limpar a tela e desenhar a lista de notas fornecida
function renderNotes(notesList) {
    const currentNotes = document.querySelectorAll('.note');
    currentNotes.forEach(n => n.remove());
    notesList.forEach(n => addNoteToDOM(n.text, n.color, n.date));
    updateCounter();
}

// 6. Lógica de busca e filtro por data
function filterNotes() {
    const textQuery = searchText.value.toLowerCase();
    const dateQuery = searchDate.value;
    const allNotes = JSON.parse(localStorage.getItem('notes-final') || '[]');

    const filtered = allNotes.filter(note => {
        const matchesText = note.text.toLowerCase().includes(textQuery);
        const matchesDate = dateQuery === "" || note.date === dateQuery;
        return matchesText && matchesDate;
    });

    renderNotes(filtered);
}

// Eventos dos botões e filtros
createBtn.addEventListener('click', () => {
    addNoteToDOM();
    updateStorage();
});

searchText.addEventListener('input', filterNotes);
searchDate.addEventListener('change', filterNotes);

clearBtn.addEventListener('click', () => {
    searchText.value = "";
    searchDate.value = "";
    const originalNotes = JSON.parse(localStorage.getItem('notes-final') || '[]');
    renderNotes(originalNotes);
});
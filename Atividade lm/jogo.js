// ===== VARIÁVEIS GLOBAIS =====
let jogador = {
  nome: '',
  boneco: '',
  raca: '',
  classe: '',
  x: 300,
  y: 220,
  size: 24,
  velocidade: 4,
  inventario: ['Poção de Vida', 'Espada de Madeira']
};

let canvas, ctx;
let teclasPressionadas = {};

// Objetos interativos no mapa
let objetosInterativos = [
  { x: 100, y: 100, width: 60, height: 60, tipo: 'casa', nome: 'Casa do Ferreiro' },
  { x: 450, y: 120, width: 60, height: 60, tipo: 'casa', nome: 'Taverna' },
  { x: 300, y: 350, width: 40, height: 40, tipo: 'npc', nome: 'Aldeão' },
  { x: 500, y: 300, width: 40, height: 40, tipo: 'bau', nome: 'Baú Misterioso' }
];

// ===== FUNÇÕES DE NAVEGAÇÃO =====
function abrirHistoria() {
  document.getElementById('menu').style.display = 'none';
  document.getElementById('historia').style.display = 'flex';
}

function abrirCustomizacao() {
  document.getElementById('historia').style.display = 'none';
  document.getElementById('customizacao').style.display = 'flex';
}

function iniciarJogo() {
  // Salvar dados do personagem
  jogador.nome = document.getElementById('nomePersonagem').value || 'Herói';
  jogador.boneco = document.getElementById('boneco').value;
  jogador.raca = document.getElementById('raca').value;
  jogador.classe = document.getElementById('classe').value;
  
  // Esconder customização e mostrar mapa
  document.getElementById('customizacao').style.display = 'none';
  document.getElementById('mapa').style.display = 'flex';
  
  // Iniciar o mapa
  iniciarMapa();
}

function voltarMenu() {
  document.getElementById('mapa').style.display = 'none';
  document.getElementById('inventario').style.display = 'none';
  document.getElementById('menu').style.display = 'flex';
  
  // Parar o loop do jogo
  window.onkeydown = null;
  window.onkeyup = null;
}

function abrirInventario() {
  document.getElementById('mapa').style.display = 'none';
  document.getElementById('inventario').style.display = 'flex';
  mostrarInventario();
}

function voltarMapa() {
  document.getElementById('inventario').style.display = 'none';
  document.getElementById('mapa').style.display = 'flex';
}

function mostrarInventario() {
  const container = document.getElementById('inventarioItens');
  container.innerHTML = '<h3>Seus Itens:</h3>';
  
  if (jogador.inventario.length === 0) {
    container.innerHTML += '<p>Inventário vazio</p>';
  } else {
    jogador.inventario.forEach(item => {
      container.innerHTML += `<div class="item">${item}</div>`;
    });
  }
}

// ===== SISTEMA DE MODAL =====
function abrirModal(titulo, texto) {
  document.getElementById('modalTitulo').textContent = titulo;
  document.getElementById('modalTexto').textContent = texto;
  document.getElementById('modalInteracao').style.display = 'flex';
}

function fecharModal() {
  document.getElementById('modalInteracao').style.display = 'none';
}

// ===== SISTEMA DO MAPA =====
function iniciarMapa() {
  canvas = document.getElementById('mapCanvas');
  ctx = canvas.getContext('2d');
  
  // Atualizar informações do jogador
  atualizarInfoJogador();
  
  // Configurar controles
  window.onkeydown = function(e) {
    teclasPressionadas[e.key] = true;
    
    // Tecla E para interagir
    if (e.key === 'e' || e.key === 'E') {
      verificarInteracao();
    }
  };
  
  window.onkeyup = function(e) {
    teclasPressionadas[e.key] = false;
  };
  
  // Iniciar loop do jogo
  gameLoop();
}

function gameLoop() {
  // Movimentação
  let moveu = false;
  
  if (teclasPressionadas['ArrowUp'] || teclasPressionadas['w']) {
    jogador.y -= jogador.velocidade;
    moveu = true;
  }
  if (teclasPressionadas['ArrowDown'] || teclasPressionadas['s']) {
    jogador.y += jogador.velocidade;
    moveu = true;
  }
  if (teclasPressionadas['ArrowLeft'] || teclasPressionadas['a']) {
    jogador.x -= jogador.velocidade;
    moveu = true;
  }
  if (teclasPressionadas['ArrowRight'] || teclasPressionadas['d']) {
    jogador.x += jogador.velocidade;
    moveu = true;
  }
  
  // Limitar movimento dentro do canvas
  jogador.x = Math.max(jogador.size/2, Math.min(canvas.width - jogador.size/2, jogador.x));
  jogador.y = Math.max(jogador.size/2, Math.min(canvas.height - jogador.size/2, jogador.y));
  
  // Desenhar o mapa
  desenharMapa();
  
  // Continuar o loop
  requestAnimationFrame(gameLoop);
}

function desenharMapa() {
  // Limpar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Céu
  ctx.fillStyle = "#87ceeb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Grama
  ctx.fillStyle = "#7ec850";
  ctx.fillRect(0, 200, canvas.width, canvas.height - 200);
  
  // Caminho
  ctx.fillStyle = "#d4a574";
  ctx.fillRect(0, 240, canvas.width, 60);
  ctx.fillRect(250, 0, 60, canvas.height);
  
  // Desenhar objetos interativos
  objetosInterativos.forEach(obj => {
    desenharObjeto(obj);
  });
  
  // Árvores decorativas
  desenharArvore(50, 320);
  desenharArvore(150, 380);
  desenharArvore(400, 350);
  desenharArvore(550, 400);
  
  // Desenhar personagem
  desenharPersonagem();
  
  // Verificar proximidade com objetos
  verificarProximidade();
}

function desenharObjeto(obj) {
  if (obj.tipo === 'casa') {
    // Casa
    ctx.fillStyle = "#8b4513";
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    
    // Telhado
    ctx.fillStyle = "#a0522d";
    ctx.beginPath();
    ctx.moveTo(obj.x - 5, obj.y);
    ctx.lineTo(obj.x + obj.width/2, obj.y - 20);
    ctx.lineTo(obj.x + obj.width + 5, obj.y);
    ctx.closePath();
    ctx.fill();
    
    // Porta
    ctx.fillStyle = "#654321";
    ctx.fillRect(obj.x + obj.width/2 - 8, obj.y + obj.height - 20, 16, 20);
    
    // Janela
    ctx.fillStyle = "#87ceeb";
    ctx.fillRect(obj.x + 10, obj.y + 15, 15, 15);
  } else if (obj.tipo === 'npc') {
    // NPC (pessoa simples)
    ctx.fillStyle = "#ff6b6b";
    ctx.fillRect(obj.x + 12, obj.y, 16, 20); // Corpo
    ctx.fillStyle = "#ffd93d";
    ctx.beginPath();
    ctx.arc(obj.x + 20, obj.y - 5, 10, 0, Math.PI * 2);
    ctx.fill(); // Cabeça
  } else if (obj.tipo === 'bau') {
    // Baú
    ctx.fillStyle = "#8b6914";
    ctx.fillRect(obj.x, obj.y + 15, obj.width, 25);
    ctx.fillRect(obj.x + 5, obj.y, obj.width - 10, 20);
    
    // Detalhe do baú
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x + 5, obj.y, obj.width - 10, 20);
  }
}

function desenharArvore(x, y) {
  // Tronco
  ctx.fillStyle = "#654321";
  ctx.fillRect(x, y, 15, 30);
  
  // Copa
  ctx.fillStyle = "#228b22";
  ctx.beginPath();
  ctx.arc(x + 7, y - 5, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 5, y + 5, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 20, y + 5, 15, 0, Math.PI * 2);
  ctx.fill();
}

function desenharPersonagem() {
  // Sombra
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.beginPath();
  ctx.ellipse(jogador.x, jogador.y + jogador.size/2 + 2, jogador.size/2, jogador.size/4, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Corpo do personagem
  ctx.fillStyle = "#4a90e2";
  ctx.fillRect(jogador.x - jogador.size/3, jogador.y - jogador.size/4, jogador.size * 0.66, jogador.size * 0.7);
  
  // Cabeça
  ctx.fillStyle = "#ffd93d";
  ctx.beginPath();
  ctx.arc(jogador.x, jogador.y - jogador.size/2, jogador.size/3, 0, Math.PI * 2);
  ctx.fill();
  
  // Olhos
  ctx.fillStyle = "#000";
  ctx.fillRect(jogador.x - 5, jogador.y - jogador.size/2 - 2, 3, 3);
  ctx.fillRect(jogador.x + 2, jogador.y - jogador.size/2 - 2, 3, 3);
  
  // Pernas
  ctx.fillStyle = "#2c3e50";
  ctx.fillRect(jogador.x - jogador.size/3, jogador.y + jogador.size/4, jogador.size/4, jogador.size/3);
  ctx.fillRect(jogador.x + jogador.size/12, jogador.y + jogador.size/4, jogador.size/4, jogador.size/3);
}

function verificarProximidade() {
  objetosInterativos.forEach(obj => {
    const distancia = Math.sqrt(
      Math.pow(jogador.x - (obj.x + obj.width/2), 2) + 
      Math.pow(jogador.y - (obj.y + obj.height/2), 2)
    );
    
    if (distancia < 60) {
      // Desenhar indicador de interação
      ctx.fillStyle = "#ffd700";
      ctx.font = "12px 'Press Start 2P'";
      ctx.textAlign = "center";
      ctx.fillText("E", obj.x + obj.width/2, obj.y - 10);
    }
  });
}

function verificarInteracao() {
  objetosInterativos.forEach(obj => {
    const distancia = Math.sqrt(
      Math.pow(jogador.x - (obj.x + obj.width/2), 2) + 
      Math.pow(jogador.y - (obj.y + obj.height/2), 2)
    );
    
    if (distancia < 60) {
      interagirComObjeto(obj);
    }
  });
}

function interagirComObjeto(obj) {
  switch(obj.tipo) {
    case 'casa':
      if (obj.nome === 'Casa do Ferreiro') {
        abrirModal('Casa do Ferreiro', 'O ferreiro está ocupado martelando uma espada. Ele acena para você e diz: "Volte mais tarde, aventureiro!"');
      } else if (obj.nome === 'Taverna') {
        abrirModal('Taverna', 'A taverna está cheia de aventureiros. O barman oferece uma bebida: "Primeira rodada é por conta da casa!"');
      }
      break;
      
    case 'npc':
      abrirModal('Aldeão', 'Aldeão: "Bem-vindo a Lúmen, ' + jogador.nome + '! Cuidado com os monstros na floresta ao norte!"');
      break;
      
    case 'bau':
      const itemEncontrado = 'Poção Mágica';
      jogador.inventario.push(itemEncontrado);
      abrirModal('Baú Misterioso', 'Você encontrou: ' + itemEncontrado + '! Foi adicionado ao seu inventário.');
      // Remover o baú após abrir
      objetosInterativos = objetosInterativos.filter(o => o !== obj);
      break;
  }
}

function atualizarInfoJogador() {
  const info = document.getElementById('playerInfo');
  info.textContent = `${jogador.nome} - ${jogador.classe} (${jogador.raca})`;
}

// ===== INICIALIZAÇÃO =====
console.log('Jogo do Ramon carregado! Versão 1.0');

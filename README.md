# ♞ Xadrez Clássico — Academia Interativa

WebApp interativo de aprendizado de xadrez 100% local no navegador (sem servidor backend necessário), inspirado na proposta editorial do **Casa 64** e fundamentado no clássico livro ***Xadrez Básico***, do Mestre Nacional **Dr. Orfeu Gilberto D'Agostini**, além de grandes partidas imortais da história do xadrez.

## Modos de Jogo

### 1. 🎓 Treino de Jogadas Clássicas (Sorteio & Desenvolvimento Interativo)
- **Acervo com 42 jogadas clássicas** organizadas em 4 categorias:
  - **Aberturas Clássicas** (*Xadrez Básico*, Cap. IV): Abertura Italiana (Giuoco Piano), Abertura Espanhola (Ruy López), Ataque Fegatello, Abertura Escocesa, Gambito Evans, Gambito do Rei, Gambito da Dama Recusado, Defesa Siciliana (Variante do Dragão), Defesa Francesa, Defesa Caro-Kann e Defesa Índia do Rei.
  - **Tática & Elementos de Combinação** (*Xadrez Básico*, Cap. III): Mate de Légal, Mate Sufocado (Legado de Philidor), Mate de Anastasia, Sacrifício Grego em h7, Mate de Corredor, Desvio do Defensor da 8ª Fileira, Ataque Duplo do Cavalo e Torres na Sétima Horizontal.
  - **Partidas Imortais & Mestres** (*Xadrez Básico*, Cap. IV e V): Partida da Ópera (Paul Morphy, 1858), Steinitz × von Bardeleben (Hastings, 1895), A Partida Imortal (Anderssen, 1851), A Sempre-Viva (Anderssen, 1852), Botvinnik × Capablanca (AVRO, 1938) e Lasker × Bauer (1889).
  - **Finais Clássicos Essenciais** (*Xadrez Básico*, Cap. II + *Understanding Chess Endgames*, John Nunn): Posição de Lucena, Posição de Philidor, Oposição & Regra da 6ª Horizontal, Triangulação (*Zugzwang*), Rei Ativo (Prokeš 1944 e Stean × Hartston 1972), Rupturas de Peões (3×3, Quadrado Georgiev e Brasília 1999), Peão da Torre & Empate no Canto, Ombreada (*Shouldering Away*), Geometria do Rei (Estudo de Réti), Oposição Distante, Bispo da Cor Errada, Defesa de Vančura, Torre Louca (Rei Afogado) e Subpromoção para Cavalo.
- **Fluxo pedagógico de 2 tentativas por lance**:
  - **1º erro**: a peça volta automaticamente e o treinador explica o motivo do erro (combinando explicação clássica + análise do Stockfish 17.1) com uma dica direcional para tentar novamente.
  - **2º erro**: a jogada correta é revelada com seta destacada no tabuleiro e explicação completa do porquê ela é a certa.

### 2. ⚔️ Modo Adversário Situacional (Stockfish 17.1 + Revisão Pós-Partida)
- **Posições situacionais semi-aleatórias** baseadas em 16 modelos clássicos (aberturas, ataques ao roque, estruturas posicionais como Peão Isolado e Bispo Bom × Mau, e finais clássicos) — sempre realistas e diferentes do diagrama exato do livro.
- **Previsão inicial da posição (Vitória ou Empate)**: o Stockfish avalia imediatamente o tabuleiro e informa se a posição tende a vitória para você ou a empate / defesa ativa.
- **Dicas em cada lance**:
  - **Seus lances**: classificados em **Bom**, **Okay** ou **Ruim**, com pista pedagógica sem estragar o raciocínio.
  - **Lances do adversário (Stockfish)**: dicas reflexivas que destacam ameaças, peças sob pressão ou vacilos do oponente para induzir seu raciocínio tático e estratégico.
- **6 níveis de adversário com dicas progressivas naturais (padrão: Iniciante):**
  1. **Iniciante (~800):** guia completo — sugere o lance, explica **por que esta peça e este plano**, mostra alternativa equivalente e desenha seta no tabuleiro (ocultável).
  2. **Estudante (~1050):** destaca a peça de origem no tabuleiro e explica o motivo concreto de movê-la (sem entregar a casa de destino; botão opcional *Preciso de ajuda: mostrar seta*).
  3. **Intermediário (~1300):** nomeia a peça e o porquê concreto na posição, sem marcação visual no tabuleiro.
  4. **Jogador de Clube (~1550):** diagnóstico do problema ou oportunidade real da posição (sem citar a peça nem a casa — você escolhe ambos).
  5. **Avançado (~1850):** apenas um lembrete tático/estratégico sutil em 1 frase.
  6. **Mestre (~2150):** sem dicas durante a partida (análise completa liberada na Revisão Pós-Partida).
- **Tema Claro / Modo Escuro** com alternância no topo e preferência salva no navegador.
- **Modo de Revisão Pós-Partida**: ao terminar (vitória, derrota ou empate), exibe precisão percentual, contagem de lances (Bons / Okay / Ruins / Graves), gráfico interativo de avaliação, barra vertical do Stockfish, navegação lance a lance (`←` / `→`), atalho para **Momentos Críticos** e seta da melhor opção do motor em cada jogada.

### 3. 📘 Conceitos Básicos (Guia Interativo)
- **Simulador interativo de movimentos e valores das peças**: clique em qualquer peça (Peão, Cavalo, Bispo, Torre, Dama, Rei) e reposicione-a em qualquer casa para visualizar seu alcance e valor relativo em pontos.
- **Guia de Notação Algébrica + Decodificador interativo**: tabela comparativa **Português (`R D T B C`) × Figuras (`♔♕♖♗♘`) × Inglês (`K Q R B N`)**, alerta prático sobre a diferença entre `R` (Rei em PT) e `R` (Rook/Torre em EN), tradutor passo a passo de lances e explicação da Notação Descritiva original de *Xadrez Básico*.
- **Seletor global de notação** na barra superior para alternar instantaneamente entre **Português**, **Figuras** e **Inglês** em todos os modos.
- **Explorador de coordenadas**, regras especiais (Roque, *En Passant*, Promoção, 5 tipos de empate) e glossário tático.

## Como Executar Localmente

Por usar ES Modules e Web Workers (Stockfish WASM), sirva a pasta com qualquer servidor HTTP estático:

```bash
# Com Python 3
python -m http.server 8080

# Ou com Node.js (npx)
npx serve .
```

Depois abra `http://localhost:8080` no navegador. Também é 100% compatível com **GitHub Pages** diretamente da branch principal!

## Créditos e Licenças
- **Stockfish 17.1 WASM** — GPLv3 (veja `stockfish-license.txt`)
- **chess.js** — BSD-2-Clause (veja `chess-license.txt`)
- Peças de xadrez baseadas no conjunto clássico Wikipedia (CC BY-SA).

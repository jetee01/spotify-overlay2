# Spotify Overlay 2.2 • Imersivo

## Atualização de 2.1 para 2.2

1. Guarde o código atual do Worker e uma cópia do repositório. Extraia o ZIP. Coloque o conteúdo na raiz da branch main de jetee01/spotify-overlay, incluindo pages/_next/static e pages/room.webp. Não crie uma pasta intermediária. A interface já está compilada.
2. No mesmo Worker de Spotify, publique worker.js como módulo. Não altere o namespace KV vinculado como MUSIC, o domínio, SPOTIFY_CLIENT_ID ou a URL HTTPS REDIRECT_URI cadastrada no Spotify com final /callback. Não envie tokens ou chaves ao GitHub. O Worker usa diretamente o repositório público e não exige GitHub Pages ou D1.
3. O painel e o Worker desta versão usam o mesmo formato novo de presets. Publique os dois na mesma atualização. Aguarde a atualização dos caches, recarregue /dashboard com Ctrl+F5 e atualize a fonte do OBS. /health informa a versão e a presença dos vínculos. Teste o login e uma música antes de entrar ao vivo.
4. Um ajuste anterior encontrado no KV aparece em Meu overlay como preset ativo. O Worker salva a coleção em presets22:ID e preserva os dados de overlay_settings:ID. A URL principal permanece válida no mesmo domínio e KV. Se precisar voltar, restaure a interface e o Worker anteriores. Alterações da 2.2 ficam na chave nova e não são replicadas para a anterior.

## Operação

- Presets guarda até 30 entradas por conta. Há quatro sugestões iniciais. Novo preset copia os ajustes atuais e ativa a cópia. Selecionar um preset troca imediatamente a seleção salva para o link principal. Para publicar ajustes visuais clique em Salvar preset. Renomear salva os ajustes e preserva o link. Excluir encerra o link daquele preset. Evite editar em duas abas ao mesmo tempo. O KV pode levar um tempo para propagar alterações.
- Links do OBS oferece o endereço principal, o fixo com ?preset=ID e o comando de chat. Use fonte Navegador no OBS com o tamanho indicado. Links dão acesso a dados públicos da faixa e à aparência. Evite divulgá-los fora do uso pretendido. O comando usa a sintaxe $(urlfetch URL).
- Players reúne os 22 estilos anteriores. Ajuste zoom, alças, textos, dimensões, cores e animação. O zoom e o cenário do editor não alteram o OBS. O botão Translúcido ou Opaco controla apenas o painel e é lembrado neste navegador.
- Na live extrai até cinco tons representativos da capa e completa paletas monocromáticas com variações. Tons são ajustados para contraste. Clique em uma amostra para fixar a paleta ou reative as cores automáticas. A edição manual das cores também desliga a automação. O fundo da interface acompanha a paleta. Se não for possível ler a imagem, o player mantém as cores manuais. O Worker inclui uma rota limitada a capas de i.scdn.co para quando a leitura direta da imagem falha.
- Em Na live escolha Sempre visível, Enquanto toca ou A cada troca de faixa. Selecionar 5, 10, 15 ou 30 segundos ativa o modo temporizado. O tempo começa na primeira detecção da faixa ou troca de preset na fonte. Reiniciar teste de exibição afeta somente a prévia. Recarregar o OBS reinicia o temporizador. O OBS verifica a faixa a cada 5 s e a aparência a cada 10 s, sujeitos ao tempo de propagação do KV.
- Testar outra capa usa dados locais e não troca a música da live. Os controles fora da demonstração enviam comandos à conta real. A reprodução remota exige dispositivo ativo, permissões e plano compatível. Se necessário, autorize novamente pelo perfil. A página pública do OBS não tem controles ativos.

## Desenvolvimento

Com Node.js 22 ou 24 execute na raiz do projeto

    npm ci --prefix next-app
    npm run build
    npm test
    node test.mjs --serve

O último comando abre um servidor de demonstração em http://127.0.0.1:3939/dashboard com perfil e KV simulados. Pare com Ctrl+C. Edite next-app/app e recompile antes de enviar pages. O build substitui pages. O Worker usa os arquivos dessa pasta diretamente. Proteja a branch principal.

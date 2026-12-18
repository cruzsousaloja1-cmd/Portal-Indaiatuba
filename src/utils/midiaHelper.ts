export function lerImagemComprimida(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem não suportado.'));
      img.onload = () => {
        const larguraMax = 1080;
        const escala = img.width > larguraMax ? larguraMax / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(leitor.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(leitor.result);
    };
    leitor.readAsDataURL(arquivo);
  });
}

export function lerVideoComoDataUrl(arquivo: File, maxSegundos = 60): Promise<string> {
  return new Promise((resolve, reject) => {
    if (arquivo.size > 25 * 1024 * 1024) {
      reject(new Error('Escolha um vídeo curto de até 25 MB.'));
      return;
    }

    const urlTemporaria = URL.createObjectURL(arquivo);
    const videoEl = document.createElement('video');
    videoEl.preload = 'metadata';

    const limpar = () => {
      URL.revokeObjectURL(urlTemporaria);
    };

    const lerArquivo = () => {
      const leitor = new FileReader();
      leitor.onerror = () => reject(new Error('Não foi possível carregar o vídeo.'));
      leitor.onload = () => resolve(String(leitor.result));
      leitor.readAsDataURL(arquivo);
    };

    videoEl.onloadedmetadata = () => {
      const duracao = videoEl.duration;
      limpar();
      if (Number.isFinite(duracao) && duracao > maxSegundos + 0.5) {
        reject(new Error('O vídeo deve ter no máximo 1 minuto (60 segundos).'));
        return;
      }
      lerArquivo();
    };

    videoEl.onerror = () => {
      limpar();
      lerArquivo();
    };

    videoEl.src = urlTemporaria;
  });
}

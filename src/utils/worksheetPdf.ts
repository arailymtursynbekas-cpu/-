import { jsPDF } from 'jspdf';
import { DigitCount, GeneratedProblem, TrainingMode } from '../types/trainer';
import { getModeMeta } from './mathEngine';

export interface WorksheetPdfOptions {
  studentName: string;
  taskCode: string;
  dateLabel: string;
  mode: TrainingMode;
  digits: DigitCount;
  rows: number;
  problems: GeneratedProblem[];
  withAnswers: boolean;
}

const LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-11-24_at_16.16.58_ea517f93.jpeg';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function createA4Canvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1654; // 200 DPI A4 width (210mm)
  canvas.height = 2339; // 200 DPI A4 height (297mm)
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

export async function generateWorksheetPdf(opts: WorksheetPdfOptions): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const logoImg = await loadImage(LOGO_URL);
  const modeMeta = getModeMeta(opts.mode);

  const pageWidth = 1654;
  const pageHeight = 2339;
  const marginX = 88;
  const marginTop = 76;
  const marginBottom = 74;
  const usableWidth = pageWidth - marginX * 2;
  const colsPerBlock = 10;
  const colW = usableWidth / colsPerBlock;

  const isOperation = !modeMeta.supportsSequence;
  const numRowsInBlock = isOperation ? 2 : opts.rows;

  const indexRowH = 28;
  const dataRowH =
    numRowsInBlock <= 6 ? 44 : numRowsInBlock <= 10 ? 38 : numRowsInBlock <= 15 ? 32 : 28;
  const answerRowH = 34;
  const answerRowsCount = opts.withAnswers ? 1 : 2;
  const blockGap = 24;

  const canvases: HTMLCanvasElement[] = [];
  let currentCanvas = createA4Canvas();
  let ctx = currentCanvas.getContext('2d')!;
  canvases.push(currentCanvas);

  // Draw Full Header on Page 1
  const drawFirstPageHeader = (): number => {
    let cursorY = marginTop;

    if (logoImg) {
      // Crop away tall vertical margins of the WhatsApp portrait image
      const sx = logoImg.width * 0.16;
      const sy = logoImg.height * 0.34;
      const sw = logoImg.width * 0.68;
      const sh = logoImg.height * 0.36;
      ctx.drawImage(logoImg, sx, sy, sw, sh, marginX, cursorY, 108, 102);
    }

    const textStartX = logoImg ? marginX + 126 : marginX;

    ctx.fillStyle = '#111827';
    ctx.font = '700 34px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(
      opts.withAnswers
        ? 'БҮРКІТ оқу орталығы · Ответы для преподавателя'
        : 'БҮРКІТ оқу орталығы · Письменное задание',
      textStartX,
      cursorY + 2
    );

    ctx.fillStyle = '#4B5563';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Уровень: ${modeMeta.shortTitle} · Разрядность: ${opts.digits} · Примеров: ${opts.problems.length}${
        modeMeta.supportsSequence ? ` · Рядов: ${opts.rows}` : ''
      }`,
      textStartX,
      cursorY + 46
    );

    ctx.fillStyle = '#6B7280';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(
      'Тел: 87476950523  ·  WhatsApp: 87476950523  ·  Instagram: @burkit_oku_ortalygy',
      textStartX,
      cursorY + 76
    );

    cursorY += 120;

    // Metadata strip (Student Name, Task Code, Date)
    ctx.strokeStyle = '#D1D5DB';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(marginX, cursorY);
    ctx.lineTo(marginX + usableWidth, cursorY);
    ctx.stroke();

    cursorY += 16;

    ctx.fillStyle = '#111827';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Ученик: ${opts.studentName || '_______________________'}`, marginX, cursorY);
    ctx.fillText(`Код задания: ${opts.taskCode}`, marginX + 660, cursorY);
    ctx.fillText(`Дата: ${opts.dateLabel}`, marginX + 1140, cursorY);

    return cursorY + 48;
  };

  const drawContinuationHeader = (pageNum: number): number => {
    ctx.fillStyle = '#4B5563';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(
      `БҮРКІТ · ${opts.withAnswers ? 'Ответы' : 'Задание'} · Код: ${opts.taskCode} · Ученик: ${
        opts.studentName || '—'
      } · Стр. ${pageNum}`,
      marginX,
      marginTop
    );
    return marginTop + 42;
  };

  let cursorY = drawFirstPageHeader();
  let pageNumber = 1;

  // Render problems in blocks of 10
  for (let startIdx = 0; startIdx < opts.problems.length; startIdx += colsPerBlock) {
    const blockProblems = opts.problems.slice(startIdx, startIdx + colsPerBlock);
    const blockH = indexRowH + numRowsInBlock * dataRowH + answerRowsCount * answerRowH;

    if (cursorY + blockH > pageHeight - marginBottom) {
      pageNumber++;
      currentCanvas = createA4Canvas();
      ctx = currentCanvas.getContext('2d')!;
      canvases.push(currentCanvas);
      cursorY = drawContinuationHeader(pageNumber);
    }

    // Outer & inner grid lines for all 10 columns
    const activeCols = blockProblems.length;
    const blockWidth = activeCols * colW;

    // Subtle shaded background for index row
    ctx.fillStyle = '#F9FAFB';
    ctx.fillRect(marginX, cursorY, blockWidth, indexRowH);

    // Subtle tint for answer row when showing answers
    if (opts.withAnswers) {
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(
        marginX,
        cursorY + indexRowH + numRowsInBlock * dataRowH,
        blockWidth,
        answerRowH
      );
    }

    // Draw horizontal lines
    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 1.25;

    const totalGridRows = 1 + numRowsInBlock + answerRowsCount;
    for (let r = 0; r <= totalGridRows; r++) {
      let y = cursorY;
      if (r === 1) y = cursorY + indexRowH;
      else if (r > 1 && r <= 1 + numRowsInBlock) y = cursorY + indexRowH + (r - 1) * dataRowH;
      else if (r > 1 + numRowsInBlock)
        y =
          cursorY +
          indexRowH +
          numRowsInBlock * dataRowH +
          (r - 1 - numRowsInBlock) * answerRowH;

      ctx.beginPath();
      ctx.moveTo(marginX, y);
      ctx.lineTo(marginX + blockWidth, y);
      ctx.stroke();
    }

    // Draw vertical column lines
    for (let c = 0; c <= activeCols; c++) {
      const x = marginX + c * colW;
      ctx.beginPath();
      ctx.moveTo(x, cursorY);
      ctx.lineTo(x, cursorY + blockH);
      ctx.stroke();
    }

    // Populate numbers in each column
    blockProblems.forEach((prob, colIdx) => {
      const colX = marginX + colIdx * colW;
      const problemNum = startIdx + colIdx + 1;

      // Index number top-left
      ctx.fillStyle = '#6B7280';
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${problemNum}.`, colX + 8, cursorY + indexRowH / 2 + 1);

      // Stacked numbers
      const fontSize = opts.digits >= 4 ? 23 : opts.digits === 3 ? 27 : 31;
      ctx.fillStyle = '#000000';
      ctx.font = `700 ${fontSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (prob.kind === 'sequence') {
        prob.sequence.forEach((val, rIdx) => {
          const cellCenterY = cursorY + indexRowH + rIdx * dataRowH + dataRowH / 2 + 1;
          const label = rIdx === 0 ? `${val}` : val >= 0 ? `${val}` : `-${Math.abs(val)}`;
          ctx.fillText(label, colX + colW / 2, cellCenterY);
        });
      } else {
        const a = prob.operands?.[0] ?? prob.sequence[0];
        const b = prob.operands?.[1] ?? prob.sequence[1];
        const op = prob.operator ?? '×';
        ctx.fillText(`${a}`, colX + colW / 2, cursorY + indexRowH + dataRowH / 2 + 1);
        ctx.fillText(`${op} ${b}`, colX + colW / 2, cursorY + indexRowH + dataRowH + dataRowH / 2 + 1);
      }

      // Fill answer if teacher answer key
      if (opts.withAnswers) {
        const ansY = cursorY + indexRowH + numRowsInBlock * dataRowH + answerRowH / 2 + 1;
        ctx.fillStyle = '#92400E';
        ctx.font = '700 24px "JetBrains Mono", monospace';
        ctx.fillText(`${prob.correctAnswer}`, colX + colW / 2, ansY);
      }
    });

    cursorY += blockH + blockGap;
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  canvases.forEach((cvs, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = cvs.toDataURL('image/jpeg', 0.94);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  });

  const safeCode = opts.taskCode.replace(/[^a-zA-Z0-9_-]/g, '') || 'worksheet';
  const filename = opts.withAnswers
    ? `Burkit_Otvety_${safeCode}.pdf`
    : `Burkit_Zadaniya_${safeCode}.pdf`;
  pdf.save(filename);
}

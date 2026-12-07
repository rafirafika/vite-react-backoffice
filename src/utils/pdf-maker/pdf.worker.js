import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

pdfMake.vfs = pdfFonts;

// cannot pass function to worker, so add layoutTable inside Worker
const layoutTable = {
  hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 2 : 1),
  vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length ? 2 : 1),
  hLineColor: (i, node) => (i === 0 || i === node.table.body.length ? 'black' : 'gray'),
  vLineColor: (i, node) => (i === 0 || i === node.table.widths.length ? 'black' : 'gray'),
};

globalThis.onmessage = (e) => {
  try {
    const docDefinition = e.data;

    // if table exist then add default layoutTable
    for (const item of docDefinition.content) {
      if (item.table) {
        item.layout = layoutTable;
      }
    }

    console.log('Data in worker', docDefinition);

    if (docDefinition.fonts?.Opensans) {
      globalThis.pdfMake.vfs['OpenSans-Regular.ttf'] = docDefinition.fonts.Opensans.normal;
      globalThis.pdfMake.vfs['OpenSans-Bold.ttf'] = docDefinition.fonts.Opensans.bold;
      globalThis.pdfMake.vfs['OpenSans-Italic.ttf'] = docDefinition.fonts.Opensans.italics;
      globalThis.pdfMake.vfs['OpenSans-BoldItalic.ttf'] = docDefinition.fonts.Opensans.bolditalics;
    }

    globalThis.pdfMake.fonts = {
      Opensans: {
        normal: 'OpenSans-Regular.ttf',
        bold: 'OpenSans-Bold.ttf',
        italics: 'OpenSans-Italic.ttf',
        bolditalics: 'OpenSans-BoldItalic.ttf',
      },
    };

    // create PDF
    pdfMake.createPdf(docDefinition).getBlob((blob) => {
      globalThis.postMessage(blob);
    });
  } catch (err) {
    console.error('!! Worker Error:', err.message);
    globalThis.postMessage({ error: err.message });
  }
};

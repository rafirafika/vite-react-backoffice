import { getDecryptLogoComp } from '@/utils/function.js';
import { getDecryptColor } from '@/components/Theme/constant.js';
import pdfFonts from '@/assets/base64/opensans.js';
import merge from 'lodash.merge';
const colors = getDecryptColor();

export const layoutTable = {
  hLineWidth: function (i, node) {
    return i === 0 || i === node.table.body.length ? 2 : 1;
  },
  vLineWidth: function (i, node) {
    return i === 0 || i === node.table.widths.length ? 2 : 1;
  },
  hLineColor: function (i, node) {
    return i === 0 || i === node.table.body.length ? 'black' : 'gray';
  },
  vLineColor: function (i, node) {
    return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
  },
};
export const generateColumnsFieldDetail = (label, value, options = {}) => {
  const { style = ['my3', 'f11'], separator = ':', widthKey } = options;
  return {
    columns: [
      {
        width: widthKey ?? 100,
        text: label,
        style: ['bold'],
      },
      {
        width: 20,
        text: separator,
        style: ['bold'],
      },
      value,
    ],
    style,
  };
};

const styles = {
  left: {
    alignment: 'left',
  },
  center: {
    alignment: 'center',
  },
  right: {
    alignment: 'right',
  },
  justify: {
    alignment: 'justify',
  },
  bold: {
    bold: true,
  },
  italics: {
    italics: true,
  },
  underline: {
    decoration: 'underline',
  },
  headerTable: {
    alignment: 'center',
    bold: true,
    color: '#FFFFFF',
    fillColor: colors.primary,
    fontSize: 11,
  },
  reportNameStyle: {
    bold: true,
    fontSize: 16,
    margin: [0, 0, 0, 20],
  },
};

for (let i = 1; i <= 50; i++) {
  if (i <= 30) {
    styles[`f${i}`] = {
      fontSize: i,
    };
  }
  if (i <= 5 || i % 5 === 0) {
    styles[`ma${i}`] = { margin: [i, i, i, i] };
    styles[`ml${i}`] = { margin: [i, 0, 0, 0] };
    styles[`mt${i}`] = { margin: [0, i, 0, 0] };
    styles[`mr${i}`] = { margin: [0, 0, i, 0] };
    styles[`mb${i}`] = { margin: [0, 0, 0, i] };
    styles[`mx${i}`] = { margin: [i, 0, i, 0] };
    styles[`my${i}`] = { margin: [0, i, 0, i] };
  }
}

const defaultOptions = {
  pageSize: 'A4',
  pageOrientation: 'landscape',
  pageMargins: [20, 50, 20, 20],
  header: {
    image: 'data:image/png;base64,' + getDecryptLogoComp().logoLogin,
    width: 150,
    margin: [3, 3],
    alignment: 'right',
  },
  content: [],
  defaultStyle: {
    font: 'Opensans',
  },
  fonts: {
    Opensans: {
      normal: pdfFonts['normal.ttf'],
      bold: pdfFonts['bold.ttf'],
      italics: pdfFonts['italic.ttf'],
      bolditalics: pdfFonts['bolditalics.ttf'],
    },
  },
  styles,
};

// Worker instance
const pdfWorker = new Worker(new URL('./pdf.worker.js', import.meta.url), {
  type: 'module',
});

export const generatePDF = (docDefinition) => {
  return new Promise((resolve, reject) => {
    pdfWorker.onmessage = (e) => {
      if (e.data instanceof Blob) resolve(e.data);
      else reject(new Error(e.data.error || 'Gagal membuat PDF'));
    };

    const mergedDoc = merge({}, defaultOptions, docDefinition);
    pdfWorker.postMessage(mergedDoc);
  });
};

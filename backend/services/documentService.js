const mammoth = require('mammoth')
const WordExtractor = require('word-extractor')
const { PDFParse } = require('pdf-parse')

async function extractDocument(buffer, mimeType, fileName) {
  const lowerName = fileName.toLowerCase()
  let text = ''

  if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
    const parser = new PDFParse({ data: buffer })
    try {
      const result = await parser.getText()
      text = result.text
    } finally {
      await parser.destroy()
    }
  } else if (lowerName.endsWith('.docx') || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer })
    text = result.value
  } else if (lowerName.endsWith('.doc') || mimeType === 'application/msword') {
    const extractor = new WordExtractor()
    const document = await extractor.extract(buffer)
    text = document.getBody()
  } else {
    throw Object.assign(new Error('Unsupported document type'), { status: 415 })
  }

  text = text.replace(/\u0000/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  if (text.length < 50) throw Object.assign(new Error('Document contains too little extractable text'), { status: 422 })
  return text
}

module.exports = { extractDocument }

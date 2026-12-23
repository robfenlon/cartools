// With no page margin, the browser has nowhere to print its own header
// and footer (date, address, page number), so pad each page instead.
const styles = `
  @page { size: A4 portrait; margin: 0; }
  body { margin: 0; }
  p { font: 16px sans-serif; padding: 10mm; }
  section {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    padding: 10mm;
  }
  section + section { break-before: page; }
  h1 { font: bold 24px sans-serif; margin: 0 0 12px; overflow-wrap: anywhere; }
  /* fill whatever the heading leaves of the page */
  img { flex: 1; min-height: 0; object-fit: contain; object-position: top; }
`;

const createPage = (doc, { heading, image }) => {
  const page = doc.createElement('section');

  if (heading) {
    const title = doc.createElement('h1');
    title.textContent = heading;
    page.append(title);
  }

  const picture = doc.createElement('img');
  picture.src = image;
  page.append(picture);

  return page;
};

// Prints maps on an A4 page each. `pages` is a list of { heading, image },
// or a promise of one if the pictures aren't ready yet.
export async function printMaps(pages, title) {
  // before waiting for anything, or the browser may block it as a pop-up
  const printWin = window.open('', '', 'width=1024,height=768');
  const doc = printWin.document;
  doc.title = title || 'Autotest map';

  const style = doc.createElement('style');
  style.textContent = styles;
  const message = doc.createElement('p');
  message.textContent = 'Getting ready to print...';
  doc.head.append(style);
  doc.body.append(message);

  try {
    const sections = (await pages).map(page => createPage(doc, page));
    doc.body.replaceChildren(...sections);
    await Promise.all([...doc.images].map(image => image.decode()));
  } catch {
    message.textContent = "Sorry, this couldn't be printed because a diagram couldn't be opened.";
    doc.body.replaceChildren(message);
    return;
  }

  printWin.print();
  printWin.close();
}

export default function printMap(image, heading) {
  return printMaps([{ heading, image }], heading);
}

// Prints a picture of a map on one A4 page, under its heading.
export default function printMap(imageUrl, heading) {
  const printWin = window.open('', '', 'width=1024,height=768');
  const doc = printWin.document;
  doc.title = heading || 'Autotest map';

  // With no page margin, the browser has nowhere to print its own header
  // and footer (date, address, page number), so pad the body instead.
  const pageStyle = doc.createElement('style');
  pageStyle.textContent = `
    @page { size: A4 portrait; margin: 0; }
    body {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      height: 100vh;
      margin: 0;
      padding: 10mm;
    }
  `;
  doc.head.append(pageStyle);

  if (heading) {
    const title = doc.createElement('h1');
    title.textContent = heading;
    title.style.cssText = 'font: bold 24px sans-serif; margin: 0 0 12px; overflow-wrap: anywhere;';
    doc.body.append(title);
  }

  const image = doc.createElement('img');
  // fill whatever the heading leaves of the page
  image.style.cssText = 'flex: 1; min-height: 0; object-fit: contain; object-position: top;';
  image.onload = () => {
    printWin.print();
    printWin.close();
  };
  image.src = imageUrl;
  doc.body.append(image);
}

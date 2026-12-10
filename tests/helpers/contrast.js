// Check rendered control colors, including transparent ancestors and gradient stops.
// This complements interaction tests and visual inspection; it is not a whole-site accessibility certification.
export async function controlContrast(locator) {
  return locator.evaluateAll(elements => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const rgba = color => {
      context.clearRect(0, 0, 1, 1); context.fillStyle = color; context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data).map((value, index) => index === 3 ? value / 255 : value);
    };
    const blend = (foreground, background) => foreground.slice(0, 3).map((value, index) => value * foreground[3] + background[index] * (1 - foreground[3])).concat(1);
    const luminance = color => color.slice(0, 3).map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
    const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
    // Child labels can use a different foreground from the button/link itself.
    const renderedLabels = elements.flatMap(element => {
      const labels = [element, ...element.querySelectorAll('*')].filter(node => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim()));
      return labels.length ? labels : [element];
    });
    return [...new Set(renderedLabels)].filter(element => element.getBoundingClientRect().width && element.getBoundingClientRect().height && !element.closest(':disabled, [aria-hidden="true"], [aria-disabled="true"], .e-disable, .e-disabled')).flatMap(element => {
      const ancestors = []; for (let current = element; current; current = current.parentElement) ancestors.unshift(current);
      let backgrounds = [[255, 255, 255, 1]];
      for (const current of ancestors) {
        const style = getComputedStyle(current);
        backgrounds = backgrounds.map(background => blend(rgba(style.backgroundColor), background));
        const colors = style.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^)]*\)|#[a-f\d]{3,8}\b/gi);
        if (colors?.length) backgrounds = backgrounds.flatMap(background => colors.map(color => blend(rgba(color), background)));
        if (backgrounds.length > 50) backgrounds = backgrounds.slice(-50);
      }
      const style = getComputedStyle(element);
      const label = (element.getAttribute('aria-label') || element.textContent || element.getAttribute('placeholder') || element.tagName).trim().slice(0, 70);
      const sample = (color, name) => {
        const foreground = rgba(color);
        const contrast = Math.min(...backgrounds.map(background => ratio(blend(foreground, background), background)));
        return { label: name, ratio: Number(contrast.toFixed(2)), color, background: style.backgroundColor };
      };
      const samples = [sample(style.color, label)];
      if (element.matches('input[placeholder], textarea[placeholder]')) samples.push(sample(getComputedStyle(element, '::placeholder').color, `${label} (placeholder)`));
      return samples;
    });
  });
}

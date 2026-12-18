/** Fill attribute-only public APIs without replacing custom component accessors. */
export function defineAttributeProperties(ElementClass, properties) {
  for (const [property, { attribute, type = 'string' }] of Object.entries(properties)) {
    if (property in ElementClass.prototype) continue;
    Object.defineProperty(ElementClass.prototype, property, {
      configurable: true,
      get() {
        if (type === 'boolean') return this.hasAttribute(attribute);
        if (type === 'booleanString') return this.getAttribute(attribute) !== 'false';
        const value = this.getAttribute(attribute);
        return type === 'number' ? (value === null ? undefined : Number(value)) : (value ?? '');
      },
      set(value) {
        if (type === 'boolean') this.toggleAttribute(attribute, Boolean(value));
        else if (value === null || value === undefined) this.removeAttribute(attribute);
        else this.setAttribute(attribute, String(value));
      },
    });
  }
}

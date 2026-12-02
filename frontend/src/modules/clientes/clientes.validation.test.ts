import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  normalizarPayloadCliente,
  sanitizarTelefonoInput,
  tieneErrores,
  validarFormularioCliente,
} from './clientes.validation.ts';

describe('clientes.validation', () => {
  it('detecta campos obligatorios vacíos', () => {
    const errores = validarFormularioCliente({
      nombre_completo: '   ',
      email: '',
      telefono: '',
      empresa: ' ',
    });

    assert.equal(tieneErrores(errores), true);
    assert.ok(errores.nombre_completo);
    assert.ok(errores.email);
    assert.ok(errores.empresa);
    assert.equal(errores.telefono, undefined);
  });

  it('rechaza formatos de email que no cumplen estándar usuario@dominio.tld', () => {
    for (const emailMalo of [
      'laura-sin-arroba',
      'correo@dominio',
      'correo@dom.c',
      'correo..doble@dom.com',
      '.correo@dom.com',
    ]) {
      const errores = validarFormularioCliente({
        nombre_completo: 'Laura Gómez',
        email: emailMalo,
        telefono: '',
        empresa: 'Innova SA',
      });

      assert.equal(tieneErrores(errores), true);
      assert.ok(errores.email, `Debió rechazar el correo: ${emailMalo}`);
    }
  });

  it('sanitizarTelefonoInput conserva solo números y recorta a 10 dígitos', () => {
    assert.equal(sanitizarTelefonoInput('55-4120-8891abc'), '5541208891');
    assert.equal(sanitizarTelefonoInput('123456789012345'), '1234567890');
    assert.equal(sanitizarTelefonoInput('solo texto'), '');
  });

  it('exige exactamente 10 dígitos numéricos cuando el teléfono tiene contenido', () => {
    const sinTelefono = validarFormularioCliente({
      nombre_completo: 'Laura Gómez',
      email: 'laura@innova.com',
      telefono: '   ',
      empresa: 'Innova SA',
    });
    assert.equal(tieneErrores(sinTelefono), false);

    for (const telInvalido of ['123456789', '12345678901', '55abc12345']) {
      const errores = validarFormularioCliente({
        nombre_completo: 'Laura Gómez',
        email: 'laura@innova.com',
        telefono: telInvalido,
        empresa: 'Innova SA',
      });
      assert.equal(tieneErrores(errores), true);
      assert.ok(errores.telefono, `Debió rechazar teléfono: ${telInvalido}`);
    }

    const telefonoValido = validarFormularioCliente({
      nombre_completo: 'Laura Gómez',
      email: 'laura@innova.com',
      telefono: '5512345678',
      empresa: 'Innova SA',
    });
    assert.equal(tieneErrores(telefonoValido), false);
  });

  it('normaliza espacios, email a minúsculas y teléfono vacío a null', () => {
    const payload = normalizarPayloadCliente({
      nombre_completo: '  Laura Gómez  ',
      email: '  LAURA@Innova.COM ',
      telefono: '   ',
      empresa: '  Innova SA ',
    });

    assert.deepEqual(payload, {
      nombre_completo: 'Laura Gómez',
      email: 'laura@innova.com',
      telefono: null,
      empresa: 'Innova SA',
    });
  });
});

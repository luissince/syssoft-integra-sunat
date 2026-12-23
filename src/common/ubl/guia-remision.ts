import { create } from 'xmlbuilder2';
import type { XMLBuilder } from 'xmlbuilder2/lib/interfaces';
import CabeceraRemitente from '../../models/guia-remision-remitente/cabecera.dto';
import DetalleRemitente from '../../models/guia-remision-remitente/detalle.dto';
import Empresa from '../../models/empresa.dto';
import MotivoTraslado from '../../constants/ubl/motivo-traslado';
import NS from '../../constants/ubl/ns';
import ModalidadTraslado from '../../constants/ubl/modalidad-traslado';
import CabeceraTransportista from '../../models/guia-remision-transportista/cabecera.dto';
import DetalleTransportista from '../../models/guia-remision-transportista/detalle.dto';

export function crearGuiaRemisionRemitenteXml(
  guiaRemision: CabeceraRemitente,
  detalles: DetalleRemitente[],
  empresa: Empresa,
): string {
  // 1. Fechas (equivalente a new DateTime(...))
  const fechaRegistro = new Date(`${guiaRemision.fecha}T${guiaRemision.hora}`);
  const fechaTraslado = new Date(`${guiaRemision.fechaTraslado}T${guiaRemision.hora}`);

  // 2. Formateadores
  const ymd = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const hms = (d: Date) => {
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // 3. Nodo raíz <DespatchAdvice>
  const doc = create({ version: '1.0', encoding: 'utf-8' })
    .ele('DespatchAdvice', {
      xmlns: NS.DESPATCH,
      'xmlns:ds': NS.DS,
      'xmlns:cac': NS.CAC,
      'xmlns:cbc': NS.CBC,
      'xmlns:ext': NS.EXT,
    });

  // 4. UBLExtensions (con espacio para la firma)
  doc.ele('ext:UBLExtensions')
    .ele('ext:UBLExtension')
    .ele('ext:ExtensionContent').txt(' ').up()
    .up()
    .up();

  // 5. Cabecera UBL
  doc.ele('cbc:UBLVersionID').txt('2.1').up();
  doc.ele('cbc:CustomizationID').txt('2.0').up();
  doc.ele('cbc:ID').txt(`${guiaRemision.serie}-${guiaRemision.numeracion}`).up();

  // Fecha y hora de emisión
  doc.ele('cbc:IssueDate').txt(ymd(fechaRegistro)).up();
  doc.ele('cbc:IssueTime').txt(hms(fechaRegistro)).up();

  // Tipo de documento (catálogo 01)
  doc.ele('cbc:DespatchAdviceTypeCode', {
    listAgencyName: 'PE:SUNAT',
    listName: 'Tipo de Documento',
    listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo01',
  }).txt(guiaRemision.codigo).up();

  // 6. Documento relacionado (solo si motivo = venta)
  if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.VENTA) {
    const ref = doc.ele('cac:AdditionalDocumentReference');

    ref.ele('cbc:ID')
      .txt(`${guiaRemision.serieRef}-${guiaRemision.numeracionRef}`).up();

    ref.ele('cbc:DocumentTypeCode', {
      listAgencyName: 'PE:SUNAT',
      listName: 'Documento relacionado al transporte',
      listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo61',
    }).txt(guiaRemision.codigoComprobanteRef).up();

    ref.ele('cbc:DocumentType')
      .txt(guiaRemision.nombreComprobanteRef).up();

    ref.ele('cac:IssuerParty')
      .ele('cac:PartyIdentification')
      .ele('cbc:ID', {
        schemeID: empresa.codigo,
        schemeAgencyName: 'PE:SUNAT',
        schemeName: 'Documento de Identidad',
        schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
      }).txt(empresa.documento).up()
      .up()
      .up()
      .up();
  }

  // 7. Datos de firma (cac:Signature)
  const signature = doc.ele('cac:Signature');
  signature.ele('cbc:ID').txt(empresa.documento).up();

  signature.ele('cac:SignatoryParty')
    .ele('cac:PartyIdentification')
    .ele('cbc:ID').txt(empresa.documento).up()
    .up()
    .ele('cac:PartyName')
    .ele('cbc:Name').dat(empresa.razonSocial).up() // CDATA
    .up()
    .up();

  signature.ele('cac:DigitalSignatureAttachment')
    .ele('cac:ExternalReference')
    .ele('cbc:URI').txt('#SysSoftIntegra').up()
    .up()
    .up();

  // 8. Emisor (DespatchSupplierParty)
  const supplier = doc.ele('cac:DespatchSupplierParty')
    .ele('cac:Party');

  supplier.ele('cac:PartyIdentification')
    .ele('cbc:ID', {
      schemeID: empresa.codigo,
      schemeName: 'Documento de Identidad',
      schemeAgencyName: 'PE:SUNAT',
      schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
    }).txt(empresa.documento).up()
    .up();

  supplier.ele('cac:PartyLegalEntity')
    .ele('cbc:RegistrationName').dat(empresa.nombreEmpresa).up() // CDATA
    .up();

  // 9. Receptor (DeliveryCustomerParty)
  const customer = doc.ele('cac:DeliveryCustomerParty')
    .ele('cac:Party');

  customer.ele('cac:PartyIdentification')
    .ele('cbc:ID', {
      schemeID: guiaRemision.codDestino,
      schemeName: 'Documento de Identidad',
      schemeAgencyName: 'PE:SUNAT',
      schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
    }).txt(guiaRemision.documentoDestino).up()
    .up();

  customer.ele('cac:PartyLegalEntity')
    .ele('cbc:RegistrationName').dat(guiaRemision.informacionDestino).up()
    .up();

  // 10. Shipment (continúa en el siguiente paso)
  const shipment = doc.ele('cac:Shipment');

  shipment.ele('cbc:ID').txt('SUNAT_Envio').up();

  shipment.ele('cbc:HandlingCode', {
    listAgencyName: 'PE:SUNAT',
    listName: 'Motivo de traslado',
    listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo20',
  }).txt(guiaRemision.codigoMotivoTraslado).up();

  shipment.ele('cbc:HandlingInstructions')
    .txt(guiaRemision.nombreMotivoTraslado).up();

  shipment.ele('cbc:GrossWeightMeasure', { unitCode: guiaRemision.codigoTipoPeso })
    .txt(String(guiaRemision.peso)).up();

  // 11. Indicadores de retorno (aplican para ambas modalidades)
  shipment.ele('cbc:SpecialInstructions')
    .txt('SUNAT_Envio_IndicadorRetornoVehiculoEnvaseVacio').up();
  shipment.ele('cbc:SpecialInstructions')
    .txt('SUNAT_Envio_IndicadorRetornoVehiculoVacio').up();

  // 12. ShipmentStage (continúa en el siguiente paso)
  const stage = shipment.ele('cac:ShipmentStage');

  stage.ele('cbc:TransportModeCode', {
    listName: 'Modalidad de traslado',
    listAgencyName: 'PE:SUNAT',
    listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo18',
  }).txt(guiaRemision.codigoModalidadTraslado).up();

  // ============================================================
  // TRANSPORTE PÚBLICO (catálogo 18, código 01)
  // ============================================================
  if (guiaRemision.codigoModalidadTraslado === ModalidadTraslado.TRANSPORTE_PUBLICO) {
    // --- CarrierParty (empresa que lleva la mercadería) ---
    const carrier = stage.ele('cac:CarrierParty');

    carrier.ele('cac:PartyIdentification')
      .ele('cbc:ID', {
        schemeID: guiaRemision.codigoConductor,
      }).txt(guiaRemision.documentoConductor).up()
      .up();

    const carrierLegal = carrier.ele('cac:PartyLegalEntity');
    carrierLegal.ele('cbc:RegistrationName')
      .dat(guiaRemision.informacionConductor).up(); // CDATA
    carrierLegal.ele('cbc:CompanyID').txt('0001').up();

    // --- LoadingTransportEvent (fecha de traslado) ---
    stage.ele('cac:LoadingTransportEvent')
      .ele('cbc:OccurrenceDate').txt(ymd(fechaTraslado)).up()
      .up();

    // --- Delivery (direcciones de llegada y partida) ---
    const delivery = shipment.ele('cac:Delivery');

    // Dirección de llegada
    const deliveryAddress = delivery.ele('cac:DeliveryAddress');
    deliveryAddress.ele('cbc:ID', {
      schemeAgencyName: 'PE:INEI',
      schemeName: 'Ubigeos',
    }).txt(guiaRemision.ubigeoLlegada).up();

    // Solo para motivo 04 (entre establecimientos)
    if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
      deliveryAddress.ele('cbc:AddressTypeCode', {
        listID: empresa.documento,
        listAgencyName: 'PE:SUNAT',
        listName: 'Establecimientos anexos',
      }).txt(guiaRemision.codigoAnexoLlegada).up();
    }

    deliveryAddress.ele('cac:AddressLine')
      .ele('cbc:Line').txt(guiaRemision.direccionLlegada).up()
      .up();

    // Dirección de partida (anidada dentro de Delivery > Despatch)
    const despatch = delivery.ele('cac:Despatch');
    const despatchAddress = despatch.ele('cac:DespatchAddress');

    despatchAddress.ele('cbc:ID', {
      schemeAgencyName: 'PE:INEI',
      schemeName: 'Ubigeos',
    }).txt(guiaRemision.ubigeoPartida).up();

    if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
      despatchAddress.ele('cbc:AddressTypeCode', {
        listID: empresa.documento,
        listAgencyName: 'PE:SUNAT',
        listName: 'Establecimientos anexos',
      }).txt(guiaRemision.codigoAnexoPartida).up();
    }

    despatchAddress.ele('cac:AddressLine')
      .ele('cbc:Line').txt(guiaRemision.direccionPartida).up()
      .up();

    // --- TransportHandlingUnit (vacío para público) ---
    shipment.ele('cac:TransportHandlingUnit').up();
  }

  // ============================================================
  // TRANSPORTE PRIVADO (catálogo 18, código 02)
  // ============================================================
  if (guiaRemision.codigoModalidadTraslado === ModalidadTraslado.TRANSPORTE_PRIVADO) {
    // --- TransitPeriod (fecha de traslado) ---
    stage.ele('cac:TransitPeriod')
      .ele('cbc:StartDate').txt(ymd(fechaTraslado)).up()
      .up();

    // --- DriverPerson (conductor principal) ---
    const driver = stage.ele('cac:DriverPerson');

    driver.ele('cbc:ID', {
      schemeID: '1',
      schemeName: 'Documento de Identidad',
      schemeAgencyName: 'PE:SUNAT',
      schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
    }).txt(guiaRemision.documentoConductor).up();

    driver.ele('cbc:FirstName').txt(guiaRemision.informacionConductor).up();
    driver.ele('cbc:FamilyName').txt(guiaRemision.informacionConductor).up();
    driver.ele('cbc:JobTitle').txt('Principal').up();

    // --- Delivery (igual estructura que público) ---
    const delivery = shipment.ele('cac:Delivery');

    const deliveryAddress = delivery.ele('cac:DeliveryAddress');
    deliveryAddress.ele('cbc:ID', {
      schemeAgencyName: 'PE:INEI',
      schemeName: 'Ubigeos',
    }).txt(guiaRemision.ubigeoLlegada).up();

    if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
      deliveryAddress.ele('cbc:AddressTypeCode', {
        listID: empresa.documento,
        listAgencyName: 'PE:SUNAT',
        listName: 'Establecimientos anexos',
      }).txt(guiaRemision.codigoAnexoLlegada).up();
    }

    deliveryAddress.ele('cac:AddressLine')
      .ele('cbc:Line').txt(guiaRemision.direccionLlegada).up()
      .up();

    const despatch = delivery.ele('cac:Despatch');
    const despatchAddress = despatch.ele('cac:DespatchAddress');

    despatchAddress.ele('cbc:ID', {
      schemeAgencyName: 'PE:INEI',
      schemeName: 'Ubigeos',
    }).txt(guiaRemision.ubigeoPartida).up();

    if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
      despatchAddress.ele('cbc:AddressTypeCode', {
        listID: empresa.documento,
        listAgencyName: 'PE:SUNAT',
        listName: 'Establecimientos anexos',
      }).txt(guiaRemision.codigoAnexoPartida).up();
    }

    despatchAddress.ele('cac:AddressLine')
      .ele('cbc:Line').txt(guiaRemision.direccionPartida).up()
      .up();

    // --- Licencia de conducir (dentro de DriverPerson) ---
    driver.ele('cac:IdentityDocumentReference')
      .ele('cbc:ID').txt(guiaRemision.licenciaConducir).up()
      .up();

    // --- TransportHandlingUnit con TransportEquipment (placa) ---
    const handlingUnit = shipment.ele('cac:TransportHandlingUnit');
    const equipment = handlingUnit.ele('cac:TransportEquipment');

    equipment.ele('cbc:ID').dat(guiaRemision.numeroPlaca).up(); // CDATA

    // ShipmentDocumentReference (entidad autorizadora)
    equipment.ele('cac:ShipmentDocumentReference')
      .ele('cbc:ID', {
        schemeID: '06',
        schemeName: 'Entidad Autorizadora',
        schemeAgencyName: 'PE:SUNAT',
      }).up() // sin texto
      .up();
  }

  // ============================================================
  // DETALLES DE BIENES A TRASLADAR (cac:DespatchLine)
  // ============================================================
  detalles.forEach((detalle, i) => {
    const index = i + 1; // PHP empieza en 1

    const line = doc.ele('cac:DespatchLine');

    // ID de línea (1, 2, 3...)
    line.ele('cbc:ID').txt(String(index)).up();

    // Cantidad entregada + unidad de medida
    line.ele('cbc:DeliveredQuantity', {
      unitCode: detalle.codigoMedida,
    }).txt(String(detalle.cantidad)).up();

    // Referencia a la línea de la orden
    line.ele('cac:OrderLineReference')
      .ele('cbc:LineID').txt(String(index)).up()
      .up();

    // Item (descripción + código del producto)
    const item = line.ele('cac:Item');
    item.ele('cbc:Description').dat(detalle.nombre).up(); // CDATA
    item.ele('cac:SellersItemIdentification')
      .ele('cbc:ID').txt(detalle.idProducto).up()
      .up();
  });

  // ============================================================
  // CIERRE
  // ============================================================

  return doc.end({ prettyPrint: false }); // firma requiere compacto
}

export function crearGuiaRemisionTrasportistaXml(
  guiaRemision: CabeceraTransportista,
  detalles: DetalleTransportista[],
  empresa: Empresa,
): string {
  // 1. Fechas (equivalente a new DateTime(...))
  const fechaRegistro = new Date(`${guiaRemision.fecha}T${guiaRemision.hora}`);
  const fechaTraslado = new Date(`${guiaRemision.fechaTraslado}T${guiaRemision.hora}`);

  // 2. Formateadores
  const ymd = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const hms = (d: Date) => {
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // 3. Nodo raíz <DespatchAdvice>
  const doc = create({ version: '1.0', encoding: 'utf-8' })
    .ele('DespatchAdvice', {
      xmlns: NS.DESPATCH,
      'xmlns:ds': NS.DS,
      'xmlns:cac': NS.CAC,
      'xmlns:cbc': NS.CBC,
      'xmlns:ext': NS.EXT,
    });

  // 4. UBLExtensions (con espacio para la firma)
  doc.ele('ext:UBLExtensions')
    .ele('ext:UBLExtension')
    .ele('ext:ExtensionContent').txt(' ').up()
    .up()
    .up();

  // 5. Cabecera UBL
  doc.ele('cbc:UBLVersionID').txt('2.1').up();
  doc.ele('cbc:CustomizationID').txt('2.0').up();
  doc.ele('cbc:ID').txt(`${guiaRemision.serie}-${guiaRemision.numeracion}`).up();

  // Fecha y hora de emisión
  doc.ele('cbc:IssueDate').txt(ymd(fechaRegistro)).up();
  doc.ele('cbc:IssueTime').txt(hms(fechaRegistro)).up();

  // Tipo de documento (catálogo 01)
  doc.ele('cbc:DespatchAdviceTypeCode', {
    listAgencyName: 'PE:SUNAT',
    listName: 'Tipo de Documento',
    listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo01',
  }).txt(guiaRemision.codigo).up();

  // // 6. Documento relacionado (solo si motivo = venta)
  // if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.VENTA) {
  //   const ref = doc.ele('cac:AdditionalDocumentReference');

  //   ref.ele('cbc:ID')
  //     .txt(`${guiaRemision.serieRef}-${guiaRemision.numeracionRef}`).up();

  //   ref.ele('cbc:DocumentTypeCode', {
  //     listAgencyName: 'PE:SUNAT',
  //     listName: 'Documento relacionado al transporte',
  //     listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo61',
  //   }).txt(guiaRemision.codigoComprobanteRef).up();

  //   ref.ele('cbc:DocumentType')
  //     .txt(guiaRemision.nombreComprobanteRef).up();

  //   ref.ele('cac:IssuerParty')
  //     .ele('cac:PartyIdentification')
  //     .ele('cbc:ID', {
  //       schemeID: empresa.codigo,
  //       schemeAgencyName: 'PE:SUNAT',
  //       schemeName: 'Documento de Identidad',
  //       schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
  //     }).txt(empresa.documento).up()
  //     .up()
  //     .up()
  //     .up();
  // }

  // // 7. Datos de firma (cac:Signature)
  // const signature = doc.ele('cac:Signature');
  // signature.ele('cbc:ID').txt(empresa.documento).up();

  // signature.ele('cac:SignatoryParty')
  //   .ele('cac:PartyIdentification')
  //   .ele('cbc:ID').txt(empresa.documento).up()
  //   .up()
  //   .ele('cac:PartyName')
  //   .ele('cbc:Name').dat(empresa.razonSocial).up() // CDATA
  //   .up()
  //   .up();

  // signature.ele('cac:DigitalSignatureAttachment')
  //   .ele('cac:ExternalReference')
  //   .ele('cbc:URI').txt('#SysSoftIntegra').up()
  //   .up()
  //   .up();

  // // 8. Emisor (DespatchSupplierParty)
  // const supplier = doc.ele('cac:DespatchSupplierParty')
  //   .ele('cac:Party');

  // supplier.ele('cac:PartyIdentification')
  //   .ele('cbc:ID', {
  //     schemeID: empresa.codigo,
  //     schemeName: 'Documento de Identidad',
  //     schemeAgencyName: 'PE:SUNAT',
  //     schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
  //   }).txt(empresa.documento).up()
  //   .up();

  // supplier.ele('cac:PartyLegalEntity')
  //   .ele('cbc:RegistrationName').dat(empresa.nombreEmpresa).up() // CDATA
  //   .up();

  // // 9. Receptor (DeliveryCustomerParty)
  // const customer = doc.ele('cac:DeliveryCustomerParty')
  //   .ele('cac:Party');

  // customer.ele('cac:PartyIdentification')
  //   .ele('cbc:ID', {
  //     schemeID: guiaRemision.codDestino,
  //     schemeName: 'Documento de Identidad',
  //     schemeAgencyName: 'PE:SUNAT',
  //     schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
  //   }).txt(guiaRemision.documentoDestino).up()
  //   .up();

  // customer.ele('cac:PartyLegalEntity')
  //   .ele('cbc:RegistrationName').dat(guiaRemision.informacionDestino).up()
  //   .up();

  // // 10. Shipment (continúa en el siguiente paso)
  // const shipment = doc.ele('cac:Shipment');

  // shipment.ele('cbc:ID').txt('SUNAT_Envio').up();

  // shipment.ele('cbc:HandlingCode', {
  //   listAgencyName: 'PE:SUNAT',
  //   listName: 'Motivo de traslado',
  //   listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo20',
  // }).txt(guiaRemision.codigoMotivoTraslado).up();

  // shipment.ele('cbc:HandlingInstructions')
  //   .txt(guiaRemision.nombreMotivoTraslado).up();

  // shipment.ele('cbc:GrossWeightMeasure', { unitCode: guiaRemision.codigoTipoPeso })
  //   .txt(String(guiaRemision.peso)).up();

  // // 11. Indicadores de retorno (aplican para ambas modalidades)
  // shipment.ele('cbc:SpecialInstructions')
  //   .txt('SUNAT_Envio_IndicadorRetornoVehiculoEnvaseVacio').up();
  // shipment.ele('cbc:SpecialInstructions')
  //   .txt('SUNAT_Envio_IndicadorRetornoVehiculoVacio').up();

  // // 12. ShipmentStage (continúa en el siguiente paso)
  // const stage = shipment.ele('cac:ShipmentStage');

  // stage.ele('cbc:TransportModeCode', {
  //   listName: 'Modalidad de traslado',
  //   listAgencyName: 'PE:SUNAT',
  //   listURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo18',
  // }).txt(guiaRemision.codigoModalidadTraslado).up();

  // // ============================================================
  // // TRANSPORTE PÚBLICO (catálogo 18, código 01)
  // // ============================================================
  // if (guiaRemision.codigoModalidadTraslado === ModalidadTraslado.TRANSPORTE_PUBLICO) {
  //   // --- CarrierParty (empresa que lleva la mercadería) ---
  //   const carrier = stage.ele('cac:CarrierParty');

  //   carrier.ele('cac:PartyIdentification')
  //     .ele('cbc:ID', {
  //       schemeID: guiaRemision.codigoConductor,
  //     }).txt(guiaRemision.documentoConductor).up()
  //     .up();

  //   const carrierLegal = carrier.ele('cac:PartyLegalEntity');
  //   carrierLegal.ele('cbc:RegistrationName')
  //     .dat(guiaRemision.informacionConductor).up(); // CDATA
  //   carrierLegal.ele('cbc:CompanyID').txt('0001').up();

  //   // --- LoadingTransportEvent (fecha de traslado) ---
  //   stage.ele('cac:LoadingTransportEvent')
  //     .ele('cbc:OccurrenceDate').txt(ymd(fechaTraslado)).up()
  //     .up();

  //   // --- Delivery (direcciones de llegada y partida) ---
  //   const delivery = shipment.ele('cac:Delivery');

  //   // Dirección de llegada
  //   const deliveryAddress = delivery.ele('cac:DeliveryAddress');
  //   deliveryAddress.ele('cbc:ID', {
  //     schemeAgencyName: 'PE:INEI',
  //     schemeName: 'Ubigeos',
  //   }).txt(guiaRemision.ubigeoLlegada).up();

  //   // Solo para motivo 04 (entre establecimientos)
  //   if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
  //     deliveryAddress.ele('cbc:AddressTypeCode', {
  //       listID: empresa.documento,
  //       listAgencyName: 'PE:SUNAT',
  //       listName: 'Establecimientos anexos',
  //     }).txt(guiaRemision.codigoAnexoLlegada).up();
  //   }

  //   deliveryAddress.ele('cac:AddressLine')
  //     .ele('cbc:Line').txt(guiaRemision.direccionLlegada).up()
  //     .up();

  //   // Dirección de partida (anidada dentro de Delivery > Despatch)
  //   const despatch = delivery.ele('cac:Despatch');
  //   const despatchAddress = despatch.ele('cac:DespatchAddress');

  //   despatchAddress.ele('cbc:ID', {
  //     schemeAgencyName: 'PE:INEI',
  //     schemeName: 'Ubigeos',
  //   }).txt(guiaRemision.ubigeoPartida).up();

  //   if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
  //     despatchAddress.ele('cbc:AddressTypeCode', {
  //       listID: empresa.documento,
  //       listAgencyName: 'PE:SUNAT',
  //       listName: 'Establecimientos anexos',
  //     }).txt(guiaRemision.codigoAnexoPartida).up();
  //   }

  //   despatchAddress.ele('cac:AddressLine')
  //     .ele('cbc:Line').txt(guiaRemision.direccionPartida).up()
  //     .up();

  //   // --- TransportHandlingUnit (vacío para público) ---
  //   shipment.ele('cac:TransportHandlingUnit').up();
  // }

  // // ============================================================
  // // TRANSPORTE PRIVADO (catálogo 18, código 02)
  // // ============================================================
  // if (guiaRemision.codigoModalidadTraslado === ModalidadTraslado.TRANSPORTE_PRIVADO) {
  //   // --- TransitPeriod (fecha de traslado) ---
  //   stage.ele('cac:TransitPeriod')
  //     .ele('cbc:StartDate').txt(ymd(fechaTraslado)).up()
  //     .up();

  //   // --- DriverPerson (conductor principal) ---
  //   const driver = stage.ele('cac:DriverPerson');

  //   driver.ele('cbc:ID', {
  //     schemeID: '1',
  //     schemeName: 'Documento de Identidad',
  //     schemeAgencyName: 'PE:SUNAT',
  //     schemeURI: 'urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06',
  //   }).txt(guiaRemision.documentoConductor).up();

  //   driver.ele('cbc:FirstName').txt(guiaRemision.informacionConductor).up();
  //   driver.ele('cbc:FamilyName').txt(guiaRemision.informacionConductor).up();
  //   driver.ele('cbc:JobTitle').txt('Principal').up();

  //   // --- Delivery (igual estructura que público) ---
  //   const delivery = shipment.ele('cac:Delivery');

  //   const deliveryAddress = delivery.ele('cac:DeliveryAddress');
  //   deliveryAddress.ele('cbc:ID', {
  //     schemeAgencyName: 'PE:INEI',
  //     schemeName: 'Ubigeos',
  //   }).txt(guiaRemision.ubigeoLlegada).up();

  //   if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
  //     deliveryAddress.ele('cbc:AddressTypeCode', {
  //       listID: empresa.documento,
  //       listAgencyName: 'PE:SUNAT',
  //       listName: 'Establecimientos anexos',
  //     }).txt(guiaRemision.codigoAnexoLlegada).up();
  //   }

  //   deliveryAddress.ele('cac:AddressLine')
  //     .ele('cbc:Line').txt(guiaRemision.direccionLlegada).up()
  //     .up();

  //   const despatch = delivery.ele('cac:Despatch');
  //   const despatchAddress = despatch.ele('cac:DespatchAddress');

  //   despatchAddress.ele('cbc:ID', {
  //     schemeAgencyName: 'PE:INEI',
  //     schemeName: 'Ubigeos',
  //   }).txt(guiaRemision.ubigeoPartida).up();

  //   if (guiaRemision.codigoMotivoTraslado === MotivoTraslado.ENTRE_ESTABLECIMIENTOS) {
  //     despatchAddress.ele('cbc:AddressTypeCode', {
  //       listID: empresa.documento,
  //       listAgencyName: 'PE:SUNAT',
  //       listName: 'Establecimientos anexos',
  //     }).txt(guiaRemision.codigoAnexoPartida).up();
  //   }

  //   despatchAddress.ele('cac:AddressLine')
  //     .ele('cbc:Line').txt(guiaRemision.direccionPartida).up()
  //     .up();

  //   // --- Licencia de conducir (dentro de DriverPerson) ---
  //   driver.ele('cac:IdentityDocumentReference')
  //     .ele('cbc:ID').txt(guiaRemision.licenciaConducir).up()
  //     .up();

  //   // --- TransportHandlingUnit con TransportEquipment (placa) ---
  //   const handlingUnit = shipment.ele('cac:TransportHandlingUnit');
  //   const equipment = handlingUnit.ele('cac:TransportEquipment');

  //   equipment.ele('cbc:ID').dat(guiaRemision.numeroPlaca).up(); // CDATA

  //   // ShipmentDocumentReference (entidad autorizadora)
  //   equipment.ele('cac:ShipmentDocumentReference')
  //     .ele('cbc:ID', {
  //       schemeID: '06',
  //       schemeName: 'Entidad Autorizadora',
  //       schemeAgencyName: 'PE:SUNAT',
  //     }).up() // sin texto
  //     .up();
  // }

  // // ============================================================
  // // DETALLES DE BIENES A TRASLADAR (cac:DespatchLine)
  // // ============================================================
  // detalles.forEach((detalle, i) => {
  //   const index = i + 1; // PHP empieza en 1

  //   const line = doc.ele('cac:DespatchLine');

  //   // ID de línea (1, 2, 3...)
  //   line.ele('cbc:ID').txt(String(index)).up();

  //   // Cantidad entregada + unidad de medida
  //   line.ele('cbc:DeliveredQuantity', {
  //     unitCode: detalle.codigoMedida,
  //   }).txt(String(detalle.cantidad)).up();

  //   // Referencia a la línea de la orden
  //   line.ele('cac:OrderLineReference')
  //     .ele('cbc:LineID').txt(String(index)).up()
  //     .up();

  //   // Item (descripción + código del producto)
  //   const item = line.ele('cac:Item');
  //   item.ele('cbc:Description').dat(detalle.nombre).up(); // CDATA
  //   item.ele('cac:SellersItemIdentification')
  //     .ele('cbc:ID').txt(detalle.idProducto).up()
  //     .up();
  // });

  // ============================================================
  // CIERRE
  // ============================================================

  return doc.end({ prettyPrint: false }); // firma requiere compacto
}
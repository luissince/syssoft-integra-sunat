import { SignedXml } from 'xml-crypto';
import CertificadoDto from '../../models/certificado.dto';

function signDocumentXml(
    xmlString: string,
    certificate: CertificadoDto,
): string {
    const sig = new SignedXml({
        privateKey: certificate.privateKey,
        publicCert: certificate.publicKey,
        signatureAlgorithm: 'http://www.w3.org/2000/09/xmldsig#rsa-sha1',
        canonicalizationAlgorithm: 'http://www.w3.org/2001/10/xml-exc-c14n#',
    });

    sig.addReference({
        xpath: '/*',
        transforms: [
            'http://www.w3.org/2000/09/xmldsig#enveloped-signature',
            'http://www.w3.org/2001/10/xml-exc-c14n#',
        ],
        digestAlgorithm: 'http://www.w3.org/2000/09/xmldsig#sha1',
        uri: '', // equivalente a ['force_uri' => true]
        isEmptyUri: true,
    });

    sig.computeSignature(xmlString, {
        location: {
            reference: "//*[local-name(.)='ExtensionContent']",
            action: 'append',
        },
    });

    return sig.getSignedXml();
}

export default signDocumentXml;
import { SignedXml } from 'xml-crypto';
import CertificadoDto from '../../models/certificado.dto';

function signDocumentXml(
    xmlString: string,
    certificate: CertificadoDto,
): string {
    const privateKey = Buffer.from(
        certificate.privateKey,
        'base64'
    ).toString('utf-8');

    const publicKey = Buffer.from(
        certificate.publicKey,
        'base64'
    ).toString('utf-8');

    const sig = new SignedXml({
        privateKey: privateKey,
        publicCert: publicKey,
        signatureAlgorithm: 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256',
        canonicalizationAlgorithm: 'http://www.w3.org/2001/10/xml-exc-c14n#',
    });

    sig.addReference({
        xpath: '/*',
        transforms: [
            'http://www.w3.org/2000/09/xmldsig#enveloped-signature',
            'http://www.w3.org/2001/10/xml-exc-c14n#',
        ],
        digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256',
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
var ntlm = require('../lib/security/ntlm');
var credssp = require('../lib/protocol/credssp');
var type = require('../lib/core/type');
var assert = require('assert');

function testNTLM() {
    console.log('Testing NTLM...');
    var negotiate = ntlm.createNegotiateMessage();
    assert(negotiate.length > 0);
    console.log('Negotiate message created');

    // Mock challenge
    var challengeBuf = Buffer.from(
        '4e544c4d53535000' + // Signature
        '02000000' +         // Type 2
        '0000' + '0000' + '28000000' + // Target Name (len 0, maxlen 0, offset 40)
        '01000000' +         // Flags (NEGOTIATE_UNICODE)
        '0102030405060708' + // Challenge
        '0000000000000000' + // Reserved
        '0000' + '0000' + '28000000', // Target Info (len 0, maxlen 0, offset 40)
        'hex'
    );
    var challenge = ntlm.decodeChallengeMessage(challengeBuf);
    assert.equal(challenge.serverChallenge.toString('hex'), '0102030405060708');
    console.log('Challenge message decoded');

    var auth = ntlm.createAuthenticateMessage('user', 'pass', 'dom', challenge);
    assert(auth.length > 0);
    console.log('Authenticate message created');
}

function testCredSSP() {
    console.log('Testing CredSSP...');
    var negoData = new credssp.NegoData(Buffer.from('test'));
    var tsReq = new credssp.TSRequest(2, negoData);
    var encoded = tsReq.encode();
    assert(encoded.length > 0);
    console.log('TSRequest encoded');

    var s = new type.Stream(encoded);
    var decoded = credssp.decodeTSRequest(s);
    assert.equal(decoded.version, 2);
    assert(decoded.negoData, 'negoData should not be null');
    assert(decoded.negoData.data, 'negoData.data should not be undefined');
    assert.equal(decoded.negoData.data.toString(), 'test');
    console.log('TSRequest decoded');
}

try {
    testNTLM();
    testCredSSP();
    console.log('All NLA tests passed!');
} catch (e) {
    console.error('NLA test failed:');
    console.error(e);
    process.exit(1);
}

import crypto from 'k6/crypto';

export default function() {
  const secretKey = 'e0ea5c368691eccca2e8c1bd2b76caf93ebb6167ff4f9354bb613ffe62733e42';
  const login = 'user001';

  function utf8ToBytes(str) {
    return new TextEncoder().encode(str);
  }

  const keyBytes = utf8ToBytes(secretKey + login);
  console.log('keyBytes:', keyBytes);
  const key = crypto.md5(keyBytes);
  console.log('MD5 hash:', key);
}

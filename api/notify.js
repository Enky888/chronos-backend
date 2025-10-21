const admin = require('firebase-admin');
const sgMail = require('@sendgrid/mail');
const Pusher = require('pusher');

const serviceAccount = {
  "project_id": "chronos-c64bf",
  "client_email": "firebase-adminsdk-fbsvc@chronos-c64bf.iam.gserviceaccount.com",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDEForhaWHK6EC6\nPNInLhUcPqSz91x9CaptFInWnnUurhxLW1ABXhT7yd7ojegLVvIwboQD8Zy8WKXk\nKJXrIqevOQv2wA77LH65qHEGW3Pw71S4rjw7IpjZsX4y+mw7jMZoeSwgn+jjpHmH\nL9lWQ7n9QuEDVnlZfH9ZaLTppe/gtvcBFA6reBjRBYkVsunVk1m0CwWYjV5VB8Sg\nuwFyNHVKiKVCjZ41y7ddmIp/S4zpce343KADVNHkc/A5FotyMRLbzei2fe/dLaKe\nOjVG/DS3CGewZB85oqKykt34Y9uN/tJtvjVSAwYN4yHu02itHPBixy9B87QQq1XJ\nl+3Ymzk7AgMBAAECggEADXsFQjjl9bag2Izc37+tyNrPpOWxEJGNC2G5li0fnj1v\nCYk2B1oJ9ENtFSzIUptAHC9E2SaPoW0wvm5B3D/uKkAwP971SLRG5Amd95Nq9Znm\nh6nGz0PyISkwJV4M+c0USNNnwrhroNbKWg5ikSknzK7/3CRiRFIoSSPHKDb1tkuO\n60Sr+272CnQzWv8mKs5VvAqgpnT2MEU5GeXwiTwzNx4mrUeZrbhu67blFpMUBM1e\nt3qyhzpazb+mobK89pSIhNUjvo/Zk5CBR5JEQVTa0lAOR5APtxVNnK9cIaEmyuSu\nsJwfFJI5WUZLnVjCEdg4EtrcLGzE+sKeyhJdfttz8QKBgQDxz0G/YY4a+COpektI\nuBpsPrAZzciT78FXxyuSQahbcnTCmbEOEOTHV4VYgzxGsxyFTV1vfRz6JSzQwPrq\ntGlkqG3Ve4o/5TLJP7WDevPKB/Vu4q6KzRmEkAxVnsDfOKtrZ104Km0yCNb8w8qa\nXMnTvqrJBUR2Nf2nSnoneqkYEQKBgQDPmGdjxCLIudEYGk+OmDPGqGMJDJ24DuLb\nPj31gDkedO9yh8bjiXAQNBv058tI1S2/cRdhR5TTc5GI5/4oaHc/NiaDPQU8mgY4\nywp1FHFpDhVL1qOUpJ2IgGSQpXl7xto68eC1S6X4L3R405/6kf3UnkMmCxWbdmo0\nqi051wCoiwKBgE9AFRVLPM67+rwl15yqsgY9+WtLlWxezKgfH7mciTgHaBsLUgsB\nIGnw1kQvJscpFrTdqTzL7X5SRsDYLqRToqMZzH2GMsZEMQPiPHQuDM5vE1JXOstE\n8xMOPuykziOaqBvYUaYBya33Vbab2MAEnyUlvUWK02hGw65ba3Oa8OZxAoGAJO8s\nledzeNr2hJ9JwEj8DUAwPo/sD682VWOBiohBoVWUtH/Ltvfg5EEhKDWFSXQEK6dn\nTXt60xQgtIbyBSZw8OIlf/v/ToToznnxZls4wkQrLc8GU4/mJz8QpVuLfaYndY1L\nOXY4FSv8QPMF54LJ8mYl9ELMmVg8FRqh6USDbXkCgYAVF5SN7Q0JkG5f6fGTV8Ql\nNqoCsNQVBEMauiI7mCPIzrm8Zcl6Ctk7JipNiIaeWQxrEYNinYS9t0FUpdNvgUgo\ndMPgtBs2cXxAqIsEQVaMVZtG+gzoaIpRX6OscjtCLvf0ofIx8Gxm7e4EI3HgCHeC\ntM5QT3cDeCc8WTa6oW8s5A==\n-----END PRIVATE KEY-----\n"
};
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
const pusher = new Pusher({ appId: process.env.PUSHER_APP_ID, key: process.env.PUSHER_KEY, secret: process.env.PUSHER_SECRET, cluster: process.env.PUSHER_CLUSTER, useTLS: true });

export default async function handler(req, res) {
  if (req.method !== 'POST') { return res.status(405).json({ message: 'Method Not Allowed' }); }
  const { teamId, authorId, notification, recipientDeviceToken } = req.body;
  try {
    const promises = [];
    if (recipientDeviceToken) { promises.push(admin.messaging().send({ notification: { title: 'Chronos', body: notification.summary }, token: recipientDeviceToken })); }
    promises.push(pusher.trigger(`private-${teamId}`, 'new-item', { type: notification.type, summary: notification.summary, author: authorId }));
    await Promise.all(promises);
    res.status(200).json({ status: 'notifications sent' });
  } catch (error) { console.error('Error:', error); res.status(500).json({ status: 'error', message: error.message }); }
}

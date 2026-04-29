const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = '8780701058:AAHIb_EGoAPS_vTaaOxc5JUACAG2ykIK5H8';
const ADMIN_CHAT_ID = '6688513144';

console.log('Проверяем бота...');
console.log('Токен:', BOT_TOKEN.substring(0, 20) + '...');

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.onText(/\/start/, (msg) => {
    console.log('Получена команда /start от:', msg.chat.id);
    bot.sendMessage(msg.chat.id, '✅ Бот работает! Ваш ID: ' + msg.chat.id);
});

bot.on('message', (msg) => {
    console.log('Получено сообщение от', msg.chat.id, ':', msg.text);
});

bot.getMe().then(botInfo => {
    console.log('✅ Бот найден! Username: @' + botInfo.username);
    console.log('Бот готов к работе!');
}).catch(err => {
    console.log('❌ Ошибка:', err.message);
});

console.log('Отправьте боту команду /start');
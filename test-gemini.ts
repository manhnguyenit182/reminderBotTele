import 'dotenv/config';
import { parseTaskInput } from './src/services/taskParser';

async function run() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const res = await parseTaskInput('nhắc tôi uống nước sau 10 phút nữa', apiKey);
    console.log(res);
  } catch (e) {
    console.error(e);
  }
}
run();

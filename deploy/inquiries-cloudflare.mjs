import { sendConfirmation } from './inquiry-confirmation.mjs';
import { EmailMessage } from 'cloudflare:email';
import { createHandler, createMime, SENDER_ADDRESS, DESTINATION_ADDRESS } from './inquiries-worker.mjs';

export default createHandler({confirm:sendConfirmation,send:async(env,input,now)=>{
  await env.NOTIFY.send(new EmailMessage(SENDER_ADDRESS, DESTINATION_ADDRESS, createMime(input,now)));
  return true;
}});

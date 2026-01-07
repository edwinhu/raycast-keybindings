import { getRaycastKeybindings } from './src/lib/getRaycastKeybindings';

async function main() {
  const result = await getRaycastKeybindings();
  console.log('Total hotkeys found:', result.length);
  console.log('Hotkeys:');
  result.forEach((kb, i) => {
    console.log(`  ${i+1}. ${kb.key} → ${kb.command} (${kb.description})`);
  });
}

main().catch(console.error);

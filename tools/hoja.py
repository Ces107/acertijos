"""python tools/hoja.py out.png n n n ... : question and answer pictures side by side, to look at them."""
import sys; from PIL import Image
I = [Image.open(f'ver/{n}{k}.png').convert('RGB') for n in sys.argv[2:] for k in 'qa']; W = Image.new('RGB', (len(I) // (2 if len(I) > 8 else 1) * 270, 540 * (2 if len(I) > 8 else 1)), 'white'); c = W.width // 270
for i, m in enumerate(I): W.paste(m.resize((262, 524), Image.LANCZOS), ((i % c) * 270, i // c * 540))
W.save(sys.argv[1])

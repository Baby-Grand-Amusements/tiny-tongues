; Umpteen: how many ways?          nasm -f bin -o umpteen umpteen.asm
; A complete 32-bit Linux program. The assembled file is the entry: header, interpreter and all.
BITS 32
org 0x10000

N equ 101                       ; totals 0..100, one cell each
D equ 100                       ; decimal digits in a cell
F equ N*D                       ; a "slot": 101 cells = one 10100-digit decimal number

; What a character has become once the reader is done with it (see "next").
%define T(c) ((c) % 87 + 32)

; ---- ELF header and program header, overlapping, with code in the unused fields
db 0x7f,"ELF"
dd 1                            ; p_type = load
dd 0                            ; p_offset
dd $$                           ; p_vaddr
dw 2,3                          ; e_type, e_machine
dd _start                       ; p_filesz
dd _start                       ; e_entry, p_memsz
dd 4                            ; e_phoff, p_flags
_start:                         ; ten free bytes in the header start here
  mov al,3                      ; read
  mov edi,esp
  mov ebp,F                     ; ebp = F for good
  mov edx,0x10020               ; these four operand bytes ARE e_phentsize=32, e_phnum=1
; ---- end of the header

  sub edi,edx                   ; the slots live below the stack
  lea ecx,[edi+ebp*4]           ; the program text goes just above them
  int 0x80                      ; read(0, text, 65568)
  std                           ; from here on everything runs downwards, last digit first

; Slots are named by the address of their last byte:
;   IN = edi+3F   V = edi+2F   ACC = edi+F   CUR = edi   and only zeros below that
; IN   what a round starts from            ACC  sum of the alternatives finished so far
; CUR  the alternative being read          V    what ACC starts from: 0, or for { } the
;                                               original IN (so 0, 1, 2... rounds all count)
; A bracket inside this one gets the next slots down, and its IN is our CUR: it starts from
; what we have, and leaves its answer where we go on from.
  inc byte [edi+ebp*2+D]        ; IN: one way to have a total of 0 (last digit of cell 0)
  push ebp                      ; stands in for an outer n, see done
  push ecx                      ; the outermost body: the whole program
  jmp again                     ; ebx = 0 from the kernel: no rounds left after this one

digit:
  imul ecx,ecx,10
  add cl,al

; ---- read a character. ecx = the number so far
next:
  mov al,[esi]
  inc esi
  aam 87                        ; al = al mod 87
  sub al,48
  jae digit                     ; only 0-9 get this far without a borrow
  add al,80
  jpo shift                     ; of the rest, only ( [ { have even parity now

; ---- an opening bracket. al = which, ecx = number in front (0 = none), esi = its body
open:
  push edx                      ; the outer n
  push esi                      ; body
  dec ecx                       ; rounds still to come after the first; -1 = no number given
  mov ebx,ecx
  neg bh                        ; bh = 0 if a number was given, else 1 (see sbb below)
  imul ecx,ebp,2
  cmp al,T('{')
  je nextround.x                ; { : smear IN down over V and ACC
  neg bh                        ; ( and [ : bh = 0 or 255
  sub edi,ebp
nextround:                      ; here edi = V
  mov ecx,ebp                   ; ACC = V
.x: mov esi,edi
  sub edi,ebp
  rep movsb                     ; leaves edi at the new CUR

; ---- start a round. ebx = rounds left, body on the stack
again:
  pop esi
  push esi
  push ebx
  inc ebx
  cmovg edx,ebx                 ; n = the round number, counting down to 1; or if this
                                ; bracket has no number, n stays what it was outside
alt:                            ; start an alternative: CUR = IN
  mov al,T(' ')                 ; by pretending to be a space
  mov ecx,-3*N                  ; after the number -303, because IN is 303 cells up
shift:                          ; CUR moves up by ecx cells, zeros come in below
  push esi
  imul esi,ecx,-D
  add esi,edi
  mov ecx,ebp
  rep movsb                     ; also leaves ecx = 0: the number is used up
  add edi,ebp
  pop esi
  cmp al,T(' ')
hop:
  je next
  cmp al,T('n')
  mov ecx,edx                   ; n is a number too (does no harm if this is not an n)
  je next

  pushad                        ; a comma or a closing bracket: ACC += CUR
  mov esi,edi
  add edi,ebp                   ; (and carry = 0)
  mov ecx,ebp
.l: lodsb                       ; one long decimal addition, 10100 digits
  adc al,[edi]
  aaa                           ; "ASCII adjust after addition", 1978
  stosb
  loop .l
  popad
  cmp al,T(',')
  je alt

; ---- a closing bracket (or the end of the line): this round is over
  pop ebx
  sbb bl,bh                     ; carry is always set here (everything that closes is below
                                ; the comma), so this is bl -= bh+1:
                                ;   number given    bh=0    count down by 1
                                ;   bare {          bh=1    255 down by 2 = 128 rounds
                                ;   bare ( or [     bh=255  borrows at once = 1 round
  jc .mv                        ; that was the last round
  cmp al,T(']')
  je again                      ; ] : keep IN and go on adding to ACC
.mv:
  xchg eax,esi                  ; keep the reading position in eax
  lea esi,[edi+ebp]
  lea edi,[esi+ebp*2]
  mov ecx,ebp
  rep movsb                     ; IN = ACC, edi = V
  jnc nextround

done:
  xchg eax,esi
  xchg eax,ecx                  ; al = 0
  pop ecx                       ; body, not needed any more
  pop edx                       ; back to the outer n
  imul ecx,ebp,3
  rep stosb                     ; leave zeros below it
  lea edi,[edi+ebp*4]
  test dh,dh
  jz hop                        ; not the outermost: read on. (n is below 256, except for the
                                ; 10100 pushed at the start. next is out of reach of a short
                                ; jump, but a je that goes there is not, and Z is set.)

; ---- print, from the last character of the last row back to the first
  mov edx,esi                   ; over the program text, which has been used up
  xchg esi,edi
  mov bl,N-1
row:
  mov al,10
  stosb
  mov cl,D
.d: lodsb
  or al,'0'
  stosb
  loop .d
.z: inc edi                     ; take the leading zeros back off
  cmp [edi],al
  je .z
  jb .n                         ; down to the newline: no ways, so no row
  dec edi
  mov al,' '
  stosb
  mov eax,ebx
.i: aam                         ; the total, digit by digit
  add al,'0'
  stosb
  shr eax,8
  jnz .i
.n: dec ebx
  jns row
  neg ebx                       ; ebx = 1 = stdout
  lea ecx,[edi+1]
  sub edx,edi
  mov al,4                      ; write
  int 0x80
  mov eax,ebx                   ; exit
  dec ebx
  int 0x80

export interface Opening {
  id: string;
  name: string;
  /** The side this opening is for. */
  side: 'white' | 'black';
  /** For Black: the first move it answers. */
  against?: 'e4' | 'd4';
  goodFirstChoice?: boolean;
  summary: string;
  /** Every move in order, White's first, each with the idea behind it. */
  moves: [san: string, idea: string][];
  /** What to do once the moves run out. */
  plan: string[];
  watchOut: string;
}

export const OPENINGS: Opening[] = [
  {
    id: 'italian',
    name: 'Italian Game',
    side: 'white',
    goodFirstChoice: true,
    summary:
      'Bring pieces out fast, aim at f7 and castle early. It teaches good habits for every other opening.',
    moves: [
      [
        'e4',
        'Take space in the centre and open lines for the bishop and queen.',
      ],
      ['e5', 'Black claims an equal share of the centre.'],
      ['Nf3', 'Develop a knight and attack the e5 pawn at the same time.'],
      ['Nc6', 'Black protects the pawn with a developing move.'],
      ['Bc4', 'The bishop points at f7, which only the black king protects.'],
      ['Bc5', 'Black does the same, aiming at f2.'],
      ['c3', 'Prepare to push d4 and build a big centre.'],
      ['Nf6', 'Black develops and attacks e4.'],
      ['d3', 'Protect e4 calmly. You can still play d4 later.'],
      ['d6', 'Black protects e5 and lets the other bishop out.'],
      ['O-O', 'King safe, rook ready. The opening has done its job.'],
    ],
    plan: [
      'Play Re1, then Nbd2-f1-g3 to bring the last knight to the kingside.',
      'Push d4 when your pieces are ready.',
      'Retreat the bishop to b3 if it is attacked, so it keeps aiming at f7.',
    ],
    watchOut:
      'Don’t rush Ng5 after Black has castled. One knight and one bishop rarely win on f7 alone.',
  },
  {
    id: 'london',
    name: 'London System',
    side: 'white',
    goodFirstChoice: true,
    summary:
      'The same solid setup against almost anything Black plays, so there is little to memorise.',
    moves: [
      ['d4', 'Take the centre. The queen already protects this pawn.'],
      ['d5', 'Black stops you from playing e4.'],
      ['Bf4', 'Bring the bishop out before e3 would lock it in.'],
      ['Nf6', 'Black develops and controls e4.'],
      ['e3', 'Support d4 and open a path for the other bishop.'],
      ['e6', 'Black builds a solid wall.'],
      ['Nf3', 'Develop and take control of e5.'],
      ['Bd6', 'Black offers to swap your best bishop.'],
      [
        'Bg3',
        'Let them take. Your h-pawn would recapture and open the h-file.',
      ],
      ['O-O', 'Black’s king is safe for now.'],
      ['Bd3', 'Aim at h7, the usual target against a castled king.'],
      ['c5', 'Black hits your centre.'],
      ['c3', 'Hold d4 with a pawn. Your pyramid of pawns is complete.'],
    ],
    plan: [
      'Play Nbd2, then put a knight on e5, where it is hard to remove.',
      'Castle kingside, then think about f4 or a queen move towards h5.',
      'If Black locks the centre, attack on the kingside.',
    ],
    watchOut:
      'When Black plays …Qb6, your b2 pawn is attacked. Qb3 or Qc2 is the calm answer.',
  },
  {
    id: 'ruy-lopez',
    name: 'Ruy Lopez',
    side: 'white',
    summary:
      'Also called the Spanish. You put slow, lasting pressure on the knight that guards e5.',
    moves: [
      ['e4', 'Take space in the centre.'],
      ['e5', 'Black does the same.'],
      ['Nf3', 'Attack e5.'],
      ['Nc6', 'Black protects it.'],
      ['Bb5', 'Attack the protector instead of the pawn.'],
      ['a6', 'Black asks the bishop what it wants.'],
      ['Ba4', 'Keep the pressure. Taking on c6 is also possible.'],
      ['Nf6', 'Black attacks e4.'],
      ['O-O', 'Castle and offer the e4 pawn. You will win it back.'],
      ['Be7', 'Black gets ready to castle.'],
      ['Re1', 'Now e4 is protected, and the threat on e5 is real.'],
      ['b5', 'Black chases the bishop before it can take on c6.'],
      ['Bb3', 'The bishop lands on the diagonal towards f7.'],
    ],
    plan: [
      'Play c3 and d4 to build a full pawn centre.',
      'Play h3 first if …Bg4 would annoy you.',
      'Bring the b1 knight round by d2, f1 and g3.',
    ],
    watchOut:
      'After …b5, move the bishop at once. A pawn on b5 and a pawn on c4 can trap it.',
  },
  {
    id: 'scotch',
    name: 'Scotch Game',
    side: 'white',
    summary:
      'Open the centre on move three. You get free piece play and simple plans.',
    moves: [
      ['e4', 'Take space in the centre.'],
      ['e5', 'Black does the same.'],
      ['Nf3', 'Attack e5.'],
      ['Nc6', 'Black protects it.'],
      ['d4', 'Break the centre open straight away.'],
      ['exd4', 'Black nearly has to take.'],
      ['Nxd4', 'Take back with a strong knight in the middle.'],
      ['Bc5', 'Black attacks that knight.'],
      ['Be3', 'Protect it and develop a piece.'],
      ['Qf6', 'Black attacks it a third time.'],
      ['c3', 'A solid pawn now holds the knight in place.'],
      ['Nge7', 'Black gets ready to castle.'],
      ['Bc4', 'Develop towards f7 and get ready to castle yourself.'],
    ],
    plan: [
      'Castle kingside quickly, because the centre is open.',
      'Use the d-file for your queen and rook.',
      'Push f4 when your king is safe.',
    ],
    watchOut:
      'Count the attackers on d4 every move. That knight is what Black goes after.',
  },
  {
    id: 'vienna',
    name: 'Vienna Game',
    side: 'white',
    summary:
      'Hold back the king’s knight so that you can push the f-pawn and attack.',
    moves: [
      ['e4', 'Take space in the centre.'],
      ['e5', 'Black does the same.'],
      ['Nc3', 'Protect e4 first, and keep the f-pawn free to move.'],
      ['Nf6', 'Black’s most common reply.'],
      ['f4', 'Strike at e5. This is the Vienna Gambit.'],
      ['d5', 'The best answer: Black hits back in the centre.'],
      ['fxe5', 'Take the pawn and attack the knight.'],
      ['Nxe4', 'The knight jumps into the middle.'],
      ['Nf3', 'Develop and stop …Qh4 check.'],
      ['Be7', 'Black gets ready to castle.'],
      ['d4', 'Support e5 and open your bishop’s path.'],
    ],
    plan: [
      'Play Bd3 to challenge the e4 knight.',
      'Castle kingside. The half-open f-file is already yours.',
      'Attack on the kingside with your pawn on e5.',
    ],
    watchOut:
      'If Black takes with 3…exf4, play 4.e5. The f6 knight has to go back home.',
  },
  {
    id: 'kings-gambit',
    name: 'King’s Gambit',
    side: 'white',
    summary:
      'Give up a pawn on move two for open lines and a fast attack. Exciting, and risky for both sides.',
    moves: [
      ['e4', 'Take space in the centre.'],
      ['e5', 'Black does the same.'],
      ['f4', 'Offer a pawn to pull Black’s e-pawn away.'],
      ['exf4', 'Black accepts.'],
      ['Nf3', 'Develop, and stop the nasty …Qh4 check.'],
      ['d5', 'Black gives the pawn back to free the pieces.'],
      ['exd5', 'Take it.'],
      ['Nf6', 'Black goes after d5.'],
      ['Bc4', 'Protect d5 and aim at f7.'],
      ['Nxd5', 'Black wins the pawn back.'],
      ['O-O', 'Get the king safe and put the rook on the f-file.'],
      ['Be7', 'Black gets ready to castle.'],
      ['d4', 'Own the centre and attack the f4 pawn with your bishop.'],
    ],
    plan: [
      'Win back the f4 pawn with your c1 bishop.',
      'Use the open f-file against f7.',
      'Keep attacking. If things slow down, your open king starts to matter.',
    ],
    watchOut:
      'Your king is less safe than usual. Always look at …Qh4 check before you move.',
  },
  {
    id: 'queens-gambit',
    name: 'Queen’s Gambit',
    side: 'white',
    summary:
      'Offer a side pawn to win the centre. It isn’t a real gambit, because you can win the pawn back.',
    moves: [
      ['d4', 'Take the centre.'],
      ['d5', 'Black does the same.'],
      ['c4', 'Attack d5 from the side.'],
      ['e6', 'Black protects d5. This is the Declined version.'],
      ['Nc3', 'Add pressure on d5.'],
      ['Nf6', 'Black adds a protector.'],
      ['Bg5', 'Pin the knight that protects d5.'],
      ['Be7', 'Black breaks the pin.'],
      ['e3', 'Open the way for your other bishop.'],
      ['O-O', 'Black castles.'],
      ['Nf3', 'Finish the kingside setup and get ready to castle.'],
    ],
    plan: [
      'Play Rc1 and Bd3, then castle.',
      'Trade on d5 and use the c-file.',
      'Push b4 and b5 later to weaken Black’s queenside pawns.',
    ],
    watchOut:
      'If Black takes on c4, don’t panic. Play e3 or Nf3, then take back with the bishop.',
  },
  {
    id: 'catalan',
    name: 'Catalan Opening',
    side: 'white',
    summary:
      'A Queen’s Gambit with the bishop on g2, where it presses on the centre and queenside all game.',
    moves: [
      ['d4', 'Take the centre.'],
      ['Nf6', 'Black controls e4.'],
      ['c4', 'Take more space.'],
      ['e6', 'Black prepares …d5.'],
      ['g3', 'Make a home for the bishop on g2.'],
      ['d5', 'Black takes a share of the centre.'],
      ['Bg2', 'The bishop now looks straight through d5.'],
      ['Be7', 'Black gets ready to castle.'],
      ['Nf3', 'Develop and cover d4.'],
      ['O-O', 'Black castles.'],
      ['O-O', 'So do you. Your king is very safe behind that bishop.'],
    ],
    plan: [
      'Play Qc2 to win back the pawn if Black takes on c4.',
      'Push e4 when it is supported, to open the long diagonal.',
      'Bring a rook to d1 or c1.',
    ],
    watchOut:
      'Don’t swap your g2 bishop lightly. Your king’s shelter depends on it.',
  },
  {
    id: 'english',
    name: 'English Opening',
    side: 'white',
    summary:
      'Fight for the centre from the side. Play often gets slow and strategic.',
    moves: [
      ['c4', 'Control d5 from the side.'],
      ['e5', 'Black takes the centre with a pawn.'],
      ['Nc3', 'Add more control of d5.'],
      ['Nf6', 'Black develops.'],
      ['Nf3', 'Attack e5.'],
      ['Nc6', 'Black protects it.'],
      ['g3', 'Get the bishop ready for the long diagonal.'],
      ['d5', 'Black opens the centre.'],
      ['cxd5', 'Swap your side pawn for a centre pawn.'],
      ['Nxd5', 'Black takes back.'],
      ['Bg2', 'The bishop now presses on d5 and b7.'],
    ],
    plan: [
      'Castle, then play d3 and Be3 or Bd2.',
      'Use the half-open c-file for a rook.',
      'Expand on the queenside with a3 and b4.',
    ],
    watchOut:
      'It is easy to play too slowly. Watch what Black does in the centre.',
  },
  {
    id: 'kings-indian-attack',
    name: 'King’s Indian Attack',
    side: 'white',
    summary: 'A setup more than a sequence. Castle first, then strike with e4.',
    moves: [
      ['Nf3', 'Develop, and stop Black from playing …e5.'],
      ['d5', 'Black takes the centre.'],
      ['g3', 'Prepare the bishop’s diagonal.'],
      ['Nf6', 'Black develops.'],
      ['Bg2', 'The bishop looks at the centre from a safe place.'],
      ['e6', 'Black builds a solid setup.'],
      ['O-O', 'King safe already on move four.'],
      ['Be7', 'Black gets ready to castle.'],
      ['d3', 'Prepare e4.'],
      ['O-O', 'Black castles.'],
      ['Nbd2', 'Support e4 with another piece.'],
      ['c5', 'Black takes queenside space.'],
      ['e4', 'Now strike in the centre.'],
    ],
    plan: [
      'Play Re1, then push e5 to take space near the black king.',
      'Swing the d2 knight to f1, then towards g4.',
      'Push the h-pawn to open lines against the king.',
    ],
    watchOut: 'If you never play e4 or e5, Black simply owns more space.',
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defence',
    side: 'black',
    against: 'e4',
    goodFirstChoice: true,
    summary:
      'Solid and hard to break. You challenge the centre and still get your light bishop out.',
    moves: [
      ['e4', 'White takes the centre.'],
      ['c6', 'Prepare to play …d5 with a pawn behind it.'],
      ['d4', 'White takes more space.'],
      ['d5', 'Challenge e4 at once.'],
      ['Nc3', 'White protects e4.'],
      ['dxe4', 'Swap a pawn and ease the pressure.'],
      ['Nxe4', 'White takes back.'],
      ['Bf5', 'Get the bishop outside before you play …e6.'],
      ['Ng3', 'White attacks the bishop.'],
      ['Bg6', 'Step back and stay on the good diagonal.'],
      ['Nf3', 'White develops.'],
      ['Nd7', 'Stop Ne5, and prepare …Ngf6.'],
    ],
    plan: [
      'Play …e6, …Ngf6 and …Bd6, then castle.',
      'Break with …c5 once you are developed.',
      'Your pawns have no weak spots, so endgames suit you.',
    ],
    watchOut:
      'When White pushes h4, the threat is h5, trapping your bishop. Answer with …h6.',
  },
  {
    id: 'sicilian',
    name: 'Sicilian Defence (Najdorf)',
    side: 'black',
    against: 'e4',
    summary:
      'The most popular fighting answer to e4. You trade a side pawn for a centre pawn and play to win.',
    moves: [
      ['e4', 'White takes the centre.'],
      ['c5', 'Control d4 from the side.'],
      ['Nf3', 'White prepares d4.'],
      ['d6', 'Stop White from pushing e5.'],
      ['d4', 'White opens the centre.'],
      ['cxd4', 'Swap your c-pawn for a centre pawn.'],
      ['Nxd4', 'White takes back.'],
      ['Nf6', 'Develop and attack e4.'],
      ['Nc3', 'White protects it.'],
      ['a6', 'Keep pieces off b5 and prepare …b5.'],
    ],
    plan: [
      'Play …e5 or …e6, then …Be7 and castle.',
      'Expand with …b5 and put a bishop on b7.',
      'Use the half-open c-file with a rook.',
    ],
    watchOut:
      'White attacks fast here. Don’t spend moves on pawns before your king is safe.',
  },
  {
    id: 'french',
    name: 'French Defence',
    side: 'black',
    against: 'e4',
    summary:
      'Let White take space, then knock the pawn centre down from the side.',
    moves: [
      ['e4', 'White takes the centre.'],
      ['e6', 'Prepare …d5 with support.'],
      ['d4', 'White takes more space.'],
      ['d5', 'Attack e4.'],
      ['e5', 'White closes the centre.'],
      ['c5', 'Hit the bottom of the pawn chain, at d4.'],
      ['c3', 'White supports d4.'],
      ['Nc6', 'Add an attacker on d4.'],
      ['Nf3', 'White adds a protector.'],
      ['Qb6', 'Attack d4 again, and b2 as well.'],
    ],
    plan: [
      'Bring the other knight to f5 by h6 or e7, to press on d4.',
      'Play …f6 later to break the e5 pawn.',
      'Find a use for your c8 bishop, which is your worst piece here.',
    ],
    watchOut:
      'White’s attack on your kingside is real. Don’t castle there without thinking about Bd3 and h7.',
  },
  {
    id: 'scandinavian',
    name: 'Scandinavian Defence',
    side: 'black',
    against: 'e4',
    summary:
      'Challenge the centre on move one. There is little theory, and you choose the type of game, not White.',
    moves: [
      ['e4', 'White takes the centre.'],
      ['d5', 'Attack it at once.'],
      ['exd5', 'White takes.'],
      ['Qxd5', 'Take back. The queen is out early, but it has a safe spot.'],
      ['Nc3', 'White develops by attacking the queen.'],
      ['Qa5', 'Move to safety, where it also pins the knight later.'],
      ['d4', 'White takes the centre.'],
      ['Nf6', 'Develop and control e4 and d5.'],
      ['Nf3', 'White develops.'],
      ['c6', 'Give the queen a way back home.'],
    ],
    plan: [
      'Play …Bf5 or …Bg4 before …e6.',
      'Then …e6, …Nbd7 and castle.',
      'Aim for a solid shape like the Caro-Kann.',
    ],
    watchOut:
      'White will try to win time by attacking your queen. Look for that threat on every move.',
  },
  {
    id: 'petrov',
    name: 'Petrov Defence',
    side: 'black',
    against: 'e4',
    summary:
      'Also called the Russian. Answer an attack with an attack, and reach a level, open game.',
    moves: [
      ['e4', 'White takes the centre.'],
      ['e5', 'You do the same.'],
      ['Nf3', 'White attacks e5.'],
      ['Nf6', 'Don’t protect. Attack e4 instead.'],
      ['Nxe5', 'White takes the pawn.'],
      ['d6', 'Chase the knight away first. This move order matters.'],
      ['Nf3', 'The knight goes back.'],
      ['Nxe4', 'Now it is safe to win the pawn back.'],
      ['d4', 'White takes the centre.'],
      ['d5', 'Hold your strong knight in place.'],
      ['Bd3', 'White attacks that knight.'],
      ['Nc6', 'Develop and press on d4.'],
    ],
    plan: [
      'Play …Be7 and castle.',
      'Use …Bg4 to pin the f3 knight.',
      'The game is level, so win it with better piece play.',
    ],
    watchOut:
      'Never take on e4 straight after 3.Nxe5. White plays Qe2, and moving your knight away can lose your queen.',
  },
  {
    id: 'queens-gambit-declined',
    name: 'Queen’s Gambit Declined',
    side: 'black',
    against: 'd4',
    goodFirstChoice: true,
    summary:
      'The classic answer to d4. You hold d5, develop everything and castle.',
    moves: [
      ['d4', 'White takes the centre.'],
      ['d5', 'You do the same.'],
      ['c4', 'White attacks d5.'],
      ['e6', 'Protect it with a pawn.'],
      ['Nc3', 'White adds pressure.'],
      ['Nf6', 'Protect d5 again and develop.'],
      ['Bg5', 'White pins your knight.'],
      ['Be7', 'Break the pin at once.'],
      ['e3', 'White opens a path for the bishop.'],
      ['O-O', 'King safe on move five.'],
      ['Nf3', 'White develops.'],
      ['h6', 'Ask the bishop to decide.'],
    ],
    plan: [
      'Free your game with …c5 at the right time.',
      'Play …b6 and …Bb7 to solve your hard bishop.',
      'Trading a pair of minor pieces gives you more room.',
    ],
    watchOut:
      'Your c8 bishop is blocked in by the e6 pawn. Have a plan for it.',
  },
  {
    id: 'slav',
    name: 'Slav Defence',
    side: 'black',
    against: 'd4',
    summary:
      'Protect d5 with the c-pawn, so the light bishop stays free to come out.',
    moves: [
      ['d4', 'White takes the centre.'],
      ['d5', 'You do the same.'],
      ['c4', 'White attacks d5.'],
      ['c6', 'Protect it and keep the c8 bishop’s path open.'],
      ['Nf3', 'White develops.'],
      ['Nf6', 'Develop and guard d5.'],
      ['Nc3', 'White adds pressure.'],
      ['dxc4', 'Take the pawn now that it is hard to win back at once.'],
      ['a4', 'White stops you from holding on with …b5.'],
      [
        'Bf5',
        'The bishop gets outside the pawns, which is the point of the Slav.',
      ],
    ],
    plan: [
      'Play …e6, …Bb4 and castle.',
      'Use the b4 square, which a4 left weak.',
      'Break with …c5 or …e5 once developed.',
    ],
    watchOut:
      'Don’t cling to the c4 pawn. Let White spend moves winning it back while you develop.',
  },
  {
    id: 'kings-indian',
    name: 'King’s Indian Defence',
    side: 'black',
    against: 'd4',
    summary:
      'Let White build a big centre, castle quickly, then attack it and go for the king.',
    moves: [
      ['d4', 'White takes the centre.'],
      ['Nf6', 'Control e4 with a piece.'],
      ['c4', 'White takes more space.'],
      ['g6', 'Prepare the bishop’s diagonal.'],
      ['Nc3', 'White prepares e4.'],
      ['Bg7', 'The bishop is your best piece in this opening.'],
      ['e4', 'White builds a full centre.'],
      ['d6', 'Stop e5 and prepare your own strike.'],
      ['Nf3', 'White develops.'],
      ['O-O', 'King safe before anything opens.'],
      ['Be2', 'White gets ready to castle.'],
      ['e5', 'Now hit the centre.'],
    ],
    plan: [
      'If White closes the centre with d5, move your f6 knight and push …f5.',
      'Roll the kingside pawns at White’s king.',
      'Keep the g7 bishop. It protects your king.',
    ],
    watchOut:
      'White is faster on the queenside. Don’t wait around, or you will be squeezed.',
  },
  {
    id: 'nimzo-indian',
    name: 'Nimzo-Indian Defence',
    side: 'black',
    against: 'd4',
    summary:
      'Pin the knight that wants to support e4. Flexible, and trusted at the very top.',
    moves: [
      ['d4', 'White takes the centre.'],
      ['Nf6', 'Control e4.'],
      ['c4', 'White takes more space.'],
      ['e6', 'Open the way for your bishop.'],
      ['Nc3', 'White wants to play e4.'],
      ['Bb4', 'Pin the knight, so e4 is not possible yet.'],
      ['e3', 'White develops calmly.'],
      ['O-O', 'Castle already.'],
      ['Bd3', 'White aims at your kingside and covers e4.'],
      ['d5', 'Take your share of the centre.'],
      ['Nf3', 'White gets ready to castle.'],
      ['c5', 'Hit the centre from the other side.'],
    ],
    plan: [
      'Take on c3 when it gives White doubled pawns.',
      'Then attack the weak pawn on c4 with …b6 and …Ba6.',
      'Keep the position closed when you have given up a bishop for a knight.',
    ],
    watchOut:
      'If White avoids it with 3.Nf3, there is no knight to pin. Play …d5 or …b6 instead.',
  },
  {
    id: 'dutch',
    name: 'Dutch Defence (Stonewall)',
    side: 'black',
    against: 'd4',
    summary:
      'Take the e4 square with pawns and attack the king. You know your plan from move one.',
    moves: [
      ['d4', 'White takes the centre.'],
      ['f5', 'Claim the e4 square straight away.'],
      ['g3', 'White prepares the best diagonal against you.'],
      ['Nf6', 'Add control of e4.'],
      ['Bg2', 'White develops.'],
      ['e6', 'Build the wall.'],
      ['Nf3', 'White develops.'],
      ['d5', 'Lock the centre. This is the Stonewall.'],
      ['O-O', 'White castles.'],
      ['Bd6', 'Aim at White’s king.'],
      ['c4', 'White presses on d5.'],
      ['c6', 'The wall is complete: c6, d5, e6 and f5.'],
    ],
    plan: [
      'Put a knight on e4.',
      'Castle, then swing the queen to h5 by e8.',
      'Bring the c8 bishop to e8 and h5 by d7.',
    ],
    watchOut:
      'You leave a hole on e5. If White puts a knight there, be ready to trade it.',
  },
];

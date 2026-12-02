import React from "react";
import { Ep001 } from "./ep001-plains";
import { Ep002 } from "./ep002-dahmer";
import { Ep003 } from "./ep003-db-cooper";
import { Ep004 } from "./ep004-bundy";
import { Ep006 } from "./ep006-alcatraz";
import { Ep009 } from "./ep009-gardner";
import { Ep010 } from "./ep010-papini";
import { Ep011 } from "./ep011-shaffer";
import { Ep013 } from "./ep013-loomis";
import { Ep014 } from "./ep014-dunbar";
import { Ep015 } from "./ep015-dannemora";

/** 回のID（episodes/ のフォルダ名）→ その回の動画。新しい回を作ったらここに1行足す */
export const EPISODES: Record<string, React.FC> = {
  "001-plains": Ep001,
  "002-dahmer": Ep002,
  "003-db-cooper": Ep003,
  "004-bundy": Ep004,
  "006-alcatraz": Ep006,
  "009-gardner": Ep009,
  "010-papini": Ep010,
  "011-shaffer": Ep011,
  "013-loomis": Ep013,
  "014-dunbar": Ep014,
  "015-dannemora": Ep015,
};

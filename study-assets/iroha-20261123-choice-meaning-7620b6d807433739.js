
(()=>{
 'use strict';
 const translations={"reading-na-past229":{"1":["번화했다","번화했습니다","번화했다(잘못된 과거형)","번화했다(잘못된 활용)"],"2":["편리했다","편리하고(잘못된 활용)","편리했습니다","편리했다(잘못된 활용)"],"3":["성행했다","성행했다(잘못된 활용)","성행했다(잘못된 활용)","성행했다(잘못된 활용)"],"4":["풍요로웠다","풍요로웠습니다","풍요로웠다(잘못된 활용)","풍요로웠다(잘못된 활용)"],"5":["지금은 스모가 야구보다 인기가 있습니다.","지금은 스모도 야구도 인기가 없습니다.","지금은 야구가 성행합니다.","지금은 스모가 성행합니다."],"6":["편리했었습니다(과거형을 중복한 잘못된 활용)","~지만","버스가 없어져서","불편해졌습니다"],"7":["조용하고","조용히","조용한 상태","조용했다"]},"reading-na-connect230":{"1":["깨끗하게 / 깨끗하고","깨끗하게 / 깨끗하고(잘못된 く 활용)","깨끗하게 / 깨끗하고(だ를 남긴 잘못된 활용)","깨끗하게 / 깨끗하고(잘못된 な 활용)"],"2":["부드럽게 / 부드럽고","부드럽게 / 부드럽고(い형용사식으로 활용한 오류)","부드럽게 / 부드럽고(だ를 남긴 오류)","부드럽게 / 부드럽고(잘못된 な 활용)"],"3":["한가롭게 / 한가롭고","한가롭게 / 한가롭고(잘못된 く 활용)","한가롭게 / 한가롭고(だ를 남긴 오류)","한가롭게 / 한가롭고(잘못된 な 활용)"],"4":["소중히 / 소중하고","소중히 / 소중하고(잘못된 く 활용)","소중히 / 소중하고(だ를 남긴 오류)","소중히 / 소중하고(잘못된 な 활용)"],"5":["떠들썩하게","온화하게","조용히","풍요롭게"],"6":["제가","정성을 담아","소중히(잘못된 연결)","해 주세요"],"7":["더럽고(잘못된 활용)","깨끗하고","깨끗하고(잘못된 활용)","더럽게"]},"reading-na-condition231":{"1":["능숙하다면 / 능숙해지다","능숙하다면 / 능숙해지다(だ 중복)","능숙하다면 / 능숙해지다(い형용사 활용 오류)","능숙하다면 / 능숙해지다(な 중복)"],"2":["불편하다면 / 불편해지다","불편하다면 / 불편해지다(だ 중복)","불편하다면 / 불편해지다(い형용사 활용 오류)","불편하다면 / 불편해지다(な 중복)"],"3":["싫어한다면 / 싫어하게 되다","싫어한다면 / 싫어하게 되다(だ 중복)","싫어한다면 / 싫어하게 되다(い형용사 활용 오류)","싫어한다면 / 싫어하게 되다(な 중복)"],"4":["튼튼하다면 / 튼튼해지다","튼튼하다면 / 튼튼해지다(だ 중복)","튼튼하다면 / 튼튼해지다(い형용사 활용 오류)","튼튼하다면 / 튼튼해지다(な 중복)"],"5":["깨끗한","추운","싫어하는","약한"],"6":["아이들은","같다면(잘못된 연결)","곧","친해지다"],"7":["깨끗하다(서술형)","깨끗하게(잘못된 활용)","깨끗하고","깨끗하게"]},"reading-na-practice":{"1":["새롭게(문맥에 맞지 않는 한자)","성행하다·활발하다","성행하다(틀린 한자)","성행하다(틀린 한자)"],"2":["진지하게(틀린 독음)","성실·진실","꼼꼼하게","성실하고 진지하게"],"3":["떠들썩한(틀린 한자)","번화한·활기찬","화려한","건강한"],"4":["싫어하는(틀린 독음)","싫어하는","깨끗한","싫어하는(틀린 독음)"],"5":["편리한(틀린 한자)","편리한","편리한(틀린 한자)","편리한(틀린 한자)"],"6":["서툰(틀린 독음)","잘하는","서툰","아랫사람·초보자"],"7":["하루 종일(틀린 독음)","하루 종일","하루 종일(틀린 독음)","하루 종일(틀린 독음)"],"8":["이 근처는 솔직합니다","이 근처는 풍요롭습니다","이 근처는 시끄럽습니다","이 근처는 조용합니다"],"9":["비행기 쪽이 편합니다","전철은 비싸고 불편합니다","전철 쪽이 비싸지 않습니다","비행기가 편리하고 저렴합니다"],"10":["좋아하는","매우 좋아하는","싫은","취향에 맞는"]},"reading-na-practice7":{"21":["같은","같은(잘못된 な 결합)","같은(잘못된 く 활용)","같은(불필요한 の 결합)"],"22":["유명하게","유명한(서술형)","유명하다","유명한"],"23":["건강 조심하세요","자유롭게","편히","과장되게"],"24":["튼튼한","서투른","이상한","온화한"],"25":["불편하지(잘못된 연결)","편리하지 않아도","불편하게 되지(잘못된 연결)","편리하지 않더라도(뒤의 ても와 중복)"],"26":["조용한","조용하다","조용하게","조용하고"],"27":["소중하게(잘못된 く 활용)","소중히","소중한","소중하다"],"28":["한가할 듯해서","한가해서","한가하게","한가한"],"29":["아름다웠습니다(잘못된 과거형)","아름다웠습니다","아름다웠습니다(잘못된 だ 결합)","아름다웠습니다(잘못된 형태)"],"30":["능숙하다","능숙하다(서술형)","능숙한","능숙하게"]},"reading-grammar-20261116":{"1":["아침 일찍 일어날 생각입니다.","일찍 일어나는 편이 좋습니다.","일찍 일어나야 합니다.","일찍 일어나지 않아도 됩니다."],"2":["마시게 해서","마시지 않아서","너무 많이 마셨기 때문에","마시고 싶지 않았기 때문에"],"3":["참석할 수 있을지 어떨지 모르겠습니다.","참석할 수 있다고 생각합니다.","참석할 수 없습니다.","참석할 생각입니다."]},"reading-verb-reading238":{"1":["열다(문맥과 맞지 않는 읽기)","열다·열어서"],"2":["배가 고프다","비다·열리다"],"3":["놀다·놀고","날다·날아서"],"4":["자라다","심다"],"5":["움직이다","일하다"],"6":["사다","팔다"],"7":["늦다","두려워하다"],"8":["누르다·찍다","꽂다·가리키다"],"9":["내리다(잘못된 읽기)","내리다"],"10":["만지다","끝나다"]},"reading-verb-kanji238":{"11":["만나다","맞다·어울리다"],"12":["씻다(잘못된 한자)","씻다"],"13":["서두르다","서두르다(잘못된 한자)"],"14":["빌다(잘못된 한자)","기도하다·빌다"],"15":["치다·공격하다","치다·입력하다"],"16":["베끼다·찍다","옮기다"],"17":["베껴 쓰다","옮기다"],"18":["가르치다(잘못된 한자)","가르치다"],"19":["떨어지다","떨어지다(잘못된 한자)"],"20":["헤엄치다(잘못된 한자)","헤엄치다"]},"reading-20261118":{"1":["~에서는","달리다(연결이 잘못된 부분)","걸어서","가겠습니다·갑시다"],"2":["내일","~인데도","~만","계속해서(잘못된 동사 결합)"],"3":["벌써 30분이나","지났는데도","~밖에","모이지 않았다(잘못된 부정형)"],"4":["중요한","모르다","절대로","자지 마세요(잘못된 부정형)"],"5":["쓰지 않게(잘못된 연결)","쓰지 않게","쓰지 않고","쓰지 않는"],"6":["사용하다","사용하지 않다의 어간","사용(ます형 어간)","사용할 수 있다의 어간"],"7":["먹었던","먹지 않는","먹지 않고","먹어서"],"8":["울리다(ます형 어간)","필요하다(ます형 어간)","팔다(ます형 어간)","타다(ます형 어간)"]},"reading-verb245-part5":{"1":["맞았다(틀린 한자)","맞았다(맞는 표기)","맞았다(틀린 한자)","맞았다(틀린 한자)"],"2":["전하다(잘못된 한자)","움직이다(잘못된 한자)","옮기다(잘못된 한자)","신고하다·전달하다"],"3":["진행됩니다","열립니다","개최됩니다(틀린 활용)","다닙니다(잘못된 형태)"],"4":["말하지 않는 편이 좋은 것은 말하면 안 된다","말하고 싶은 것도 굳이 말할 필요가 없다","말하고 싶은 것이라면 말하지 않으면 안 된다","말해도 그만 안 해도 그만인 것은 말하지 않는 편이 좋다"],"5":["처음 만났지만 그녀에게 친근감을 느꼈다","컴퓨터라면 금방 익힐 수 있습니다","겨우 일을 익혔습니다","저 식당, 기억하십니까?"]},"reading-verb245-part6":{"6":["곧, 머지않아","보다(시험을 치르다의 문맥에서 부적절)","자지 않고","공부하고 있습니다"],"7":["여기는","위험한","~이기 때문에","놀지 마세요(잘못된 부정형)"],"8":["아직","있으니까","그렇게","서둘러도(문맥상 서두르지 않아도)"],"9":["빨리","~하면(조건)","천천히","먹으세요라고 하려는 잘못된 형태"],"10":["노래를 하다라는 부자연스러운 결합","할 수 있지만","능숙하게, 잘","(악기를) 연주할 수 없습니다"],"11":["일찍","일어나지 않고(~하지 않은 채), 이 문맥에서는 원인 표현 부적절","지각","하다(〜てしまう의 연결 형태)"],"12":["아버지가","엄격해서","9시까지","돌아가야 한다의 잘못된 활용"],"13":["~라고(인용 조사)","하다(여기서는 いう로 고쳐야 함)","공부하면 할수록","어려워지다"],"14":["조금","추우므로","~가(주격/희망 대상)","마시고 싶다(잘못된 활용)"],"15":["중요한","있으므로","몸이 아파도","가야 한다(잘못된 활용)"]},"reading-verb-forms244":{"1":["가다","가지 않다","가면","가자"],"2":["갈 때","갑니다","가라","가다"],"3":["가지 않다","가면","가자","갈 때"],"4":["갑니다","가라","가다","가지 않다"],"5":["가면","가자","갈 때","갑니다"],"6":["가라","가다","가지 않다","가면"],"7":["가자","갈 때","갑니다","가라"],"8":["먹다","먹지 않다","먹으면","먹자"],"9":["먹을 때","먹습니다","먹어라","먹다"],"10":["먹지 않다","먹으면","먹자","먹을 때"],"11":["먹습니다","먹어라","먹다","먹지 않다"],"12":["먹으면","먹자","먹을 때","먹습니다"],"13":["먹어라","먹다","먹지 않다","먹으면"],"14":["먹자","먹을 때","먹습니다","먹어라"],"15":["오다","오지 않다","오면","오자"],"16":["올 때","옵니다","와라","오다"],"17":["오지 않다","오면","오자","올 때"],"18":["옵니다","와라","오다","오지 않다"],"19":["오면","오자","올 때","옵니다"],"20":["와라","오다","오지 않다","오면"],"21":["오자","올 때","옵니다","와라"],"22":["하다","하지 않다","하면","하자"],"23":["할 때","합니다","할 때","하다"],"24":["하지 않다","하면","하자","할 때"],"25":["합니다","합니다","하다","하지 않다"],"26":["하면","하자","할 때","합니다"],"27":["해라","하다","하지 않다","하면"],"28":["하자","할 때","합니다","해야지"]},"reading-na-adj":{"1":["좋아하지 않다","좋아하지 않다(잘못된 부정 활용)","좋아하지 않다(だ가 중복된 잘못된 활용)","좋아하지 않다(잘못된 활용)"],"2":["솔직하지 않다","솔직하지 않다(잘못된 부정 활용)","솔직하지 않다(だ가 중복된 잘못된 활용)","솔직하지 않다(잘못된 활용)"],"3":["성실하지 않다","성실하지 않다(잘못된 부정 활용)","성실하지 않다(だ가 중복된 잘못된 활용)","성실하지 않다(잘못된 활용)"],"4":["능숙하지 않다","능숙하지 않다(잘못된 부정 활용)","능숙하지 않다(だ가 중복된 잘못된 활용)","능숙하지 않다(잘못된 활용)"],"5":["잘하는, 특기인","능숙한","서툰","잘 못하는, 어려워하는"],"6":["친절한","~이기 때문에","~에게","있습니다"],"7":["소중한","힘든","소중하다(명사 수식에는 잘못된 형태)","힘든(な형용사의 명사 수식)"],"8":["신선한(틀린 한자)","친절","신선한(틀린 한자)","신선한(올바른 한자)"],"9":["무엇이든","~지만/~이","채소","좋아하다(ではありません 앞의 だ가 불필요)"],"10":["깨끗하지(부정 연결)","깨끗하지(잘못된 활용)","깨끗하지(だ가 중복된 잘못된 활용)","깨끗하게는(이 문맥에 맞지 않음)"]},"reading-i-adj":{"1":["재미있으면","재미있으면(잘못된 조건형)","재미있어지다","재미있었다"],"2":["적으면","적으면(잘못된 조건형)","적어지다","적었다"],"3":["더러우면","더러우면(잘못된 조건형)","더러워지다","더러웠다"],"4":["깊으면","깊으면(잘못된 조건형)","깊어지다","깊었다"],"5":["좋으면","좋으면(잘못된 조건형)","좋아지다","좋았다"],"6":["즐거우면","즐거우면(잘못된 조건형)","즐거워지다","즐거웠다"],"7":["바빠지다","바빠지다(잘못된 활용)","바쁘면","바빴다"],"8":["빨라지다","빨라지다(잘못된 활용)","빠르면","빨랐다"],"9":["넓어지다","넓어지다(잘못된 활용)","넓으면","넓었다"],"10":["깊어지다","깊어지다(잘못된 활용)","깊으면","깊었다"],"11":["쉬워지다","쉬워지다(잘못된 활용)","쉬우면","쉬웠다"],"12":["좋아지다","좋아지다(잘못된 활용)","좋으면","좋았다"],"13":["이 가게 물건은 좋지만 가격이 비싸다","이 가게 물건은 별로 좋지 않다","이 가게의 물건도 가격도 마음에 든다","이 가게 물건은 좋지 않지만 가격이 싸다"],"14":["좋으면(조건형이 잘못됨)","~에/~으로","~라도","갑시다"],"15":["시작해서","조금","조금씩의 ~씩","재미있어지다(잘못된 형태)"],"16":["깨끗하게","더럽게","깊게","무겁게(잘못된 활용)"],"17":["쉽게","좋게","싸게","비싸게"]},"reading-practice1":{"1":["두꺼운","더운(날씨)","따뜻한","뜨거운(음식·차)"],"2":["어렵게","쉽게","그립게","훌륭하게"],"3":["진한","가는·가느다란","굵은","긴"],"4":["시간이 별로 없으니 서둘러 주세요","여기는 아이들에게 위험합니다","담배는 몸에 나쁘니 피우지 않는 편이 좋겠어요","더우니 뜨거운 커피는 마시고 싶지 않습니다"],"5":["그림을 싫어합니다","그림에 서툽니다","그림을 잘 그립니다","그림을 좋아합니다"],"6":["~까지는","더웠습니다(い형용사에 でした를 붙인 잘못된 형태)","~하기에는","좋은"],"7":["하려고","생각하고 있습니다","바빠서(잘못된 연결)","갈 수 없을 것 같습니다"],"8":["내리기 시작하다","일찍","돌아가는 편이","좋다고(だ가 불필요)"],"9":["춥지만","작년","~만큼","춥지 않습니다(잘못된 부정 활용)"],"10":["보았던","재미있었습니다(잘못된 과거 활용)","한 번 더","보고 싶다"],"11":["정중한 접두어 お","것","즐겁게(문맥상 부적절)","하고 있습니다"],"12":["깊게(병이 심해지다의 문맥에서 부적절)","~하기 전에","빨리","가세요"],"13":["졸업의","~이 되면","~의","그리워지다(잘못된 연결)"],"14":["높은","높은 곳·높은 정도","높이","높게"],"15":["값이 싼","쉬운","값이 쌌다","쉬웠다"],"16":["나쁘다","나빠서","좋다","좋아서"],"17":["기쁘다","잘 알고 있다·상세하다","즐겁다","괴롭다"],"18":["밝지","시끄럽지","어둡지","검지"]},"reading-practice2":{"1":["괴로워서","달아서","써서(맛이 쓰다)","매워서"],"2":["빨간","하얀","파란","노란"],"3":["격렬한","험한·험악한","심한","엄격한"],"4":["남에게 보여 주지 않는 나쁜 면이 있다","어두워서 잘 보이지 않는다","슬퍼 보인다","표정을 짓고 있다"],"5":["이 가게는 가격도 싸고 맛도 좋습니다","공부와 일에도 편리하고 쓰기 쉬운 펜을 소개해 주세요","사토 선생님의 설명은 이해하기 쉽습니다","이 책은 글자가 크고 읽기 쉽습니다"],"6":["~까지 가다","~하기에는","~보다","빠르다"],"7":["창문을 열다","~하면","~에서","~이"],"8":["키가 크고(일본어에선 背が高くて가 자연스러움)","잘생겨서","분명히","~일 것입니다"],"9":["매우","~지만","~의","좋지 않다(잘못된 부정형)"],"10":["~도","~도","매우","어렵다고(だ가 불필요)"],"11":["집에서 가까운(명사 수식의 조사 확인)","찾아 보았다","그 책","팔고 있지 않았다"],"12":["~의","그다지","굵지 않다(잘못된 부정형)","가늡니다"],"13":["깨끗하고","좋으니까(잘못된 だ 결합)","~에게","있습니다"],"14":["~을","~인데도","좀처럼","시원해지다(잘못된 に 연결)"],"15":["쉬운/값이 싼(문맥에서는 쉬운 의미)","아마","~에/~으로","~일 것입니다"],"16":["달지 않고(잘못된 부정 활용)","달지 않더라도(잘못된 연결)","달더라도","달지 않고"],"17":["모두","많이","많은","많다"],"18":["더럽다","엄격하다","괴롭다","떫다"],"19":["즐거웠다","어려웠다","좋지 않았다","부끄러웠다"],"20":["넓이(잘못된 명사형)","넓은","넓으면(잘못된 활용)","넓이"]},"reading-verb246-part7":{"16":["떨어졌습니다(자동사)","떨어뜨렸습니다(타동사)","옮겼습니다","움직였습니다"],"17":["씻고","씻지 않고(잘못된 활용)","씻지 않고","씻지 않고(잘못된 활용)"],"18":["들어가다+너무(잘못된 형태)","넣다+너무(잘못된 활용)","너무 많이 들어가다(자동사)","너무 많이 넣다"],"19":["걷다의 ~か형(여기서는 부적절)","걷다(ます형 어간)","걷다(사전형)","걷자(의지형)"],"20":["가르치는 방법","가르치는 방법(잘못된 활용)","가르치고 싶다","가르치고 싶다(잘못된 활용)"]}};
 const additionalEvidence={
  'reading-verb245-part5':{
   1:'날씨 예보가 실제 날씨와 맞았을 때는 予報が当たる를 씁니다. あたった는 当たる의 과거형입니다.',
   2:'주운 물건을 파출소에 가져다주는 상황입니다. 届ける의 ます형 어간 届け에 ましょう를 붙입니다.',
   3:'행사를 실시한다는 뜻의 行う에 수동형을 쓰면 行われる입니다. 입학식이 열린다는 뜻으로 쓰였습니다.',
   4:'〜なければならない와 〜なくてはいけない는 둘 다 해야 한다는 의무를 나타냅니다.',
   5:'이 문장의 覚えている는 지난 일을 기억하고 있다는 뜻입니다. 전에 갔던 식당을 기억하는지 묻는 문장과 같은 쓰임입니다.',
  },
  'reading-verb245-part6':{
   6:'시험을 치른다는 뜻은 試験を受ける입니다. 試験を見る는 시험을 보는 사람의 응시를 뜻하지 않습니다.',
   7:'遊ぶ의 부정형은 遊ばない입니다. 금지하는 표현은 「ない형 + でください」이므로 遊ばないでください가 됩니다.',
   8:'시간이 충분해서 서두르지 않아도 된다는 문맥입니다. 「〜なくても」를 써서 急がなくても間に合います라고 합니다.',
  },
 };
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 function findUnit(q){for(const unit of window.app?.exam?.reviewInventory?.()||[])if(unit.questions?.includes(q))return unit.key;return window.IROHA_STORAGE?.getItem('jp_exam_active_unit_v1')||'';}
 const normalize=value=>String(value??'').normalize('NFKC').replace(/[\s。、，,.！？!?「」『』（）()\[\]{}]/gu,'');
 function displayedText(option){
  if(option?.full!=null)return String(option.full);
  if(Array.isArray(option?.answers))return String(option.answers[0]?.[0]??'');
  if(Array.isArray(option?.parts))return option.parts.map(p=>p?.t??p?.text??'').join('');
  return '';
 }
 function resolveSourceIndex(question,option,renderIndex,usingDisplayOptions){
  if(!usingDisplayOptions)return renderIndex;
  const idx=Number(option?.choiceIndex);
  if(option?.choiceIndex!==undefined&&Number.isInteger(idx)&&idx>=0&&idx<question.choices.length)return idx;
  const text=normalize(displayedText(option));
  if(text){
   const matches=question.choices.map((item,i)=>normalize(item.full)===text?i:-1).filter(i=>i>=0);
   if(matches.length===1)return matches[0];
   // Identical textbook tokens can occur in multiple labelled positions (e.g. A=も, B=も).
   // Practice descriptors use original zero-based choice ids, so disambiguate only when
   // the recorded id's original text matches what is actually displayed.
   const idString=String(option?.id??'');
   if(/^\d+$/.test(idString)){
    const byId=Number(idString);
    if(matches.includes(byId))return byId;
   }
  }
  return -1;
 }
 // Always follow the actual visible order, not the textbook's stored order.
 // In lesson/review drills, the choices are randomized. In practice and nightly review,
 // the displayed options are captured as descriptor options.
 function render(question,unitKey,visibleOptions,answerId,selectedId,hasSummary=false){
  if(!question?.choices||![2,4].includes(question.choices.length))return '';
  const key=unitKey||findUnit(question),translated=translations[key]?.[String(question.id)]||[];
  const withVisibleOptions=Array.isArray(visibleOptions)&&visibleOptions.length===question.choices.length;
  const options=withVisibleOptions?visibleOptions:question.choices;
  const lines=options.map((option,displayIndex)=>{
    const sourceIndex=resolveSourceIndex(question,option,displayIndex,withVisibleOptions);
    const source=question.choices[sourceIndex];
    const japanese=displayedText(option)||source?.full||'';const japaneseHtml=examChoiceMarkup(question,{full:japanese},()=>source?.reading?furigana(japanese,source.reading):escape(japanese));
    const ko=source?.invalidSpelling?'잘못된 한자 표기 · 독음 없음':source?String(source.ko||translated[sourceIndex]||''):'';
    // Use the same answer identity as the answer buttons whenever available.
    const hasVisibleAnswer=answerId!==null&&answerId!==undefined&&option?.id!==null&&option?.id!==undefined;
    const right=hasVisibleAnswer?String(option.id)===String(answerId):sourceIndex===Number(question.correct);
    const chosen=selectedId!==null&&selectedId!==undefined&&option?.id!==null&&option?.id!==undefined&&String(option.id)===String(selectedId);
    return '<div class="iroha-choice-row '+(right?'is-answer':'')+'"><span class="iroha-choice-letter">'+String.fromCharCode(65+displayIndex)+'.</span><div><div lang="ja">'+japaneseHtml+'</div>'+(()=>{const label=[ko,right?'정답':(chosen&&!right)?'내 답':''].filter(Boolean).join(' · ');return label?'<div class="iroha-choice-label">'+escape(label)+'</div>':'';})()+'</div></div>';
  }).join('');
  const sentence=question.studyFull||question.full||'';
  return '<section class="iroha-all-choice-meaning" aria-label="지문과 전체 선택지 한국어 해석"><h3>지문·전체 선택지 해석</h3>'+
   (question.ko?'<p class="iroha-passage-ko"><b>문제 해석:</b> '+escape(question.ko)+'</p>':'')+
   lines+(!hasSummary&&question.kind==='error'&&sentence?'<p class="iroha-corrected"><strong>수정한 올바른 문장</strong><span lang="ja">'+(question.studyReading||question.reading?furigana(sentence,question.studyReading||question.reading):escape(sentence))+'</span></p>':'')+
   (!hasSummary&&question.correction?'<p class="iroha-corrected"><b>수정:</b> '+escape(question.correction)+'</p>':'')+
   (!hasSummary&&question.explanationKo?'<p class="iroha-corrected"><b>문법 설명:</b> '+escape(question.explanationKo)+'</p>':'')+'</section>';
 }
 function completedBlank(question){
  if(question?.kind!=='blank')return null;
  const pieces=String(question.full||'').split(/[_＿]{2,}/u);
  const choice=question.choices?.[question.correct];
  const answer=String(choice?.full||question.answers?.[0]?.[0]||'').trim();
  if(pieces.length!==2||!answer)return null;
  const [before,after]=pieces;
  const canonical=String(question.studyFull||'');
  const prefix=canonical.startsWith(before)?before:before.replace(/、$/u,'');
  const canonicalTarget=canonical.startsWith(prefix)&&canonical.endsWith(after)
   ? canonical.slice(prefix.length,canonical.length-after.length)
   : '';
  const useCanonical=!!canonicalTarget&&!/[。！？_＿]/u.test(canonicalTarget);
  const text=useCanonical?canonical:before+answer+after;
  const target=useCanonical?canonicalTarget:answer;
  const offset=useCanonical?prefix.length:before.length;
  const endOfSentence=/[。！？]/gu;
  const breaks=[...text.matchAll(endOfSentence)].map(match=>match.index+1);
  const start=breaks.findLast(end=>end<=offset)||0;
  const end=breaks.find(end=>end>offset)||text.length;
  const sourceReading=String(useCanonical?question.studyReading||'':question.reading||'');
  const readingParts=sourceReading.match(/[^。！？]+[。！？]*|[。！？]+/gu)||[];
  const writtenParts=text.match(/[^。！？]+[。！？]*|[。！？]+/gu)||[];
  const reading=!/[_＿]/u.test(sourceReading)&&readingParts.length===writtenParts.length
   ? readingParts[breaks.filter(position=>position<=start).length]||'' : '';
  return {text:text.slice(start,end),target,offset:offset-start,reading,answerReading:choice?.reading||'',whole:start===0&&end===text.length};
 }
 function correctedSentence(question){
  if(question?.kind!=='error'||!question.studyFull)return null;
  const text=question.studyFull;
  const [before,after='']=String(question.correction||'').split('→').map(part=>part.trim());
  const replacement=after.split(/[（(]/u,1)[0].trim();
  // Confirm the position against both versions. The same expression can also occur
  // in a different part of the original sentence.
  const offsets=[];
  if(before&&replacement){
   for(let index=question.full.indexOf(before);index>=0;index=question.full.indexOf(before,index+before.length)){
    if(question.full.slice(0,index)+replacement+question.full.slice(index+before.length)===text)offsets.push(index);
   }
  }
  return {text,reading:question.studyReading||'',target:offsets.length===1?replacement:'',
   offset:offsets[0],whole:true};
 }
 function learningEvidence(question,choice,unitKey){
  const evidence=String(question.evidence||'').trim();
  const explanation=String(question.explanationKo||'').trim();
  const fromEvidence=/^첨부\s*교재\s*사진/u.test(evidence)?'':
   evidence.replace(/^교재\s*\d+\s*쪽(?:\s*\d+\s*번)?(?:\s*·\s*|$)/u,'').trim();
  return explanation||additionalEvidence[unitKey||findUnit(question)]?.[question.id]||fromEvidence||String(choice?.why||'').trim();
 }
 function readingSentence(question){
  return completedBlank(question)?.text||question?.studyFull||question?.full||'';
 }
 function sentenceAudio(text){
  return text?'<button type="button" class="exam-btn iroha-reading-sentence-audio" data-listening-label="문장 듣기" data-reading-audio="'+escape(text)+'">문장 듣기</button>':'';
 }
 function completeSentenceMarkup(model,translation,label){
  const marker=model.target?'<mark class="iroha-reading-filled">'+furigana(model.target,model.answerReading||'')+'</mark>':'';
  const sentence=marker?blankFurigana(model.text,model.reading,model.target,marker,model.offset):furigana(model.text,model.reading);
  return '<div class="iroha-reading-completed"><p class="iroha-reading-complete-label">'+label+'</p>'+
   '<p class="iroha-reading-complete-ja notranslate" lang="ja">'+readingLayoutMarkup(sentence)+'</p>'+
   (translation?'<p class="iroha-reading-complete-ko" lang="ko">'+escape(translation)+'</p>':'')+'</div>';
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-reading-audio]');
  if(!button||!button.closest('.screen.active'))return;
  window.app.media.speak(button.dataset.readingAudio,0.72);
 });
 // Use display positions and stable option IDs, including shuffled drills.
 function resultSummary(question,unitKey,correct,fallback,answerKo,options=[],answerId,selectedId){
  const right=options.findIndex(option=>String(option.id)===String(answerId));
  const picked=options.findIndex(option=>String(option.id)===String(selectedId));
  const choice=question?.choices?.[question.correct];
  const correction=question?.kind==='error'?question.correction:'';
  const japanese=correction||displayedText(options[right])||choice?.full||fallback;
  const kana=correction?'':String(choice?.reading||'').trim();
  const read=normalize(japanese)!==normalize(kana)?kana:'';
  const meaning=correction?'':String(choice?.ko||translations[unitKey||findUnit(question)]?.[String(question.id)]?.[question.correct]||answerKo||'').trim();
  const evidence=learningEvidence(question,choice,unitKey);
  const label=index=>index<0?'':String.fromCharCode(65+index)+'. ';
  const ownAnswer=!correct&&picked>=0?displayedText(options[picked]):'';
  const completed=completedBlank(question)||correctedSentence(question);
  const audio=sentenceAudio(completed?.text||readingSentence(question));
  return '<div class="iroha-reading-result" role="status"><div class="iroha-reading-verdict '+(correct?'is-correct':'is-incorrect')+'"><span aria-hidden="true">'+(correct?'✓':'×')+'</span>'+(correct?'정답':'오답')+'</div>'+
   (japanese?'<p class="iroha-reading-result-ja"><b>정답</b> <span lang="ja"'+(read?' data-explicit-answer-reading':'')+'>'+escape(label(right)+japanese)+'</span></p>':'')+
   (read?'<p class="iroha-reading-result-kana" lang="ja">'+escape(read)+'</p>':'')+
   (meaning?'<p class="iroha-reading-result-ko" lang="ko">'+escape(meaning)+'</p>':'')+
   (ownAnswer?'<p class="iroha-reading-result-own"><b>내 답</b> <span lang="ja">'+escape(label(picked)+ownAnswer)+'</span></p>':'')+
   (completed?completeSentenceMarkup(completed,completed.whole?question.ko:'',correction?'고친 문장':'완성 문장'):'')+
   (evidence?'<p class="iroha-reading-result-note" lang="ko"><b>핵심 근거</b> '+escape(evidence)+'</p>':'')+audio+'</div>';
 }
 function byId(unitKey,number,visibleOptions,answerId,selectedId){
  const unit=window.app?.exam?.reviewInventory?.().find(u=>u.key===unitKey);
  const question=unit?.questions?.find(q=>String(q.id)===String(number));
  return question?render(question,unitKey,visibleOptions,answerId,selectedId):'';
 }
 window.IROHA_READING_CHOICE_KO=Object.freeze({render,resultSummary,byId,translations,readingSentence});
})();

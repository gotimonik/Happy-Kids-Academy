/**
 * Every part of the 3D body a child can touch. The `id`s match the shapes in
 * `public/models/body/*.bin`, so a name here always belongs to the right
 * place on the model.
 */
export type BodyLayer = "outside" | "muscles" | "bones" | "inside";

export interface BodyPart {
  readonly id: string;
  readonly name: string;
  /** What a doctor calls it, shown small underneath. */
  readonly doctorName?: string;
  readonly fact: string;
  readonly color?: string;
  /** Which way the body turns to show it. Front when left out. */
  readonly from?: "back" | "side";
  /** Hidden behind other parts or tiny, so "Find it!" never asks for it. */
  readonly tricky?: boolean;
}

const OUTSIDE: readonly BodyPart[] = [
  { id: "head", name: "Head", fact: "Your head keeps your brain safe inside.", from: "side" },
  { id: "hair", name: "Hair", fact: "Hair helps keep your head warm, and it grows a tiny bit every day." },
  { id: "forehead", name: "Forehead", fact: "Your forehead wrinkles when you look surprised!" },
  { id: "eyebrow", name: "Eyebrow", fact: "Eyebrows stop sweat from running into your eyes." },
  { id: "eye", name: "Eye", fact: "You see with your eyes. They blink to stay clean." },
  { id: "ear", name: "Ear", fact: "You hear with your ears. They help you balance too.", from: "side" },
  { id: "nose", name: "Nose", fact: "You smell and breathe with your nose." },
  { id: "cheek", name: "Cheek", fact: "Your cheeks puff out like balloons when you blow." },
  { id: "mouth", name: "Mouth", fact: "You eat, talk, sing and smile with your mouth." },
  { id: "chin", name: "Chin", fact: "Your chin moves up and down when you chew." },
  { id: "neck", name: "Neck", fact: "Your neck lets you turn your head to look around." },
  { id: "shoulder", name: "Shoulder", fact: "Your shoulder lets your arm swing all the way around." },
  { id: "chest", name: "Chest", fact: "Your heart and lungs live inside your chest." },
  { id: "armpit", name: "Armpit", fact: "Your armpit is under your arm. It's very ticklish!", tricky: true },
  { id: "upper-arm", name: "Upper arm", fact: "Your upper arm goes from your shoulder to your elbow." },
  { id: "elbow", name: "Elbow", fact: "Your elbow is where your arm bends.", from: "back" },
  { id: "forearm", name: "Forearm", fact: "Your forearm goes from your elbow to your wrist." },
  { id: "wrist", name: "Wrist", fact: "Your wrist bends so you can wave hello!" },
  { id: "hand", name: "Hand", fact: "Your hands hold, clap, draw and high-five." },
  { id: "thumb", name: "Thumb", fact: "Your thumb helps you grab things. Thumbs up!" },
  { id: "fingers", name: "Fingers", fact: "Every fingertip has its own swirly pattern called a fingerprint." },
  { id: "tummy", name: "Tummy", fact: "Your food goes into your tummy after you swallow it." },
  { id: "back", name: "Back", fact: "Your back helps you stand up tall.", from: "back" },
  { id: "hips", name: "Hips", fact: "Your hips join your legs to your body. Give them a wiggle!" },
  { id: "bottom", name: "Bottom", fact: "Your bottom is a soft cushion for sitting on.", from: "back" },
  { id: "thigh", name: "Thigh", fact: "Your thigh is the top part of your leg. It's very strong." },
  { id: "knee", name: "Knee", fact: "Your knee bends so you can run, jump and kneel." },
  { id: "shin", name: "Shin", fact: "Your shin is the front of your lower leg." },
  { id: "calf", name: "Calf", fact: "Your calf is the back of your lower leg. It helps you stand on tiptoe.", from: "back" },
  { id: "ankle", name: "Ankle", fact: "Your ankle joins your foot to your leg." },
  { id: "foot", name: "Foot", fact: "Your feet carry you everywhere you go." },
  { id: "heel", name: "Heel", fact: "Your heel is the back of your foot. It touches the ground first when you walk.", from: "back" },
  { id: "toes", name: "Toes", fact: "You have ten toes. They help you balance." },
];

const RED = "#E0584C";
const ROSE = "#EC7A6B";
const BRICK = "#C9443C";

const MUSCLES: readonly BodyPart[] = [
  { id: "forehead-muscle", name: "Forehead muscle", doctorName: "frontalis", fact: "It lifts your eyebrows when you're surprised.", color: ROSE },
  { id: "blink-muscle", name: "Blinking muscle", doctorName: "orbicularis oculi", fact: "It closes your eyes when you blink or sleep.", color: BRICK },
  { id: "smile-muscle", name: "Smiling muscle", doctorName: "zygomaticus", fact: "It pulls your mouth up into a big smile!", color: "#F2917F", tricky: true },
  { id: "kiss-muscle", name: "Kissing muscle", doctorName: "orbicularis oris", fact: "It goes around your lips so you can kiss and whistle.", color: RED },
  { id: "chewing-muscle", name: "Chewing muscle", doctorName: "masseter and temporalis", fact: "It closes your jaw so you can bite an apple.", color: "#D95C50", from: "side" },
  { id: "neck-muscle", name: "Neck muscles", fact: "They turn your head and help you nod yes.", color: ROSE },
  { id: "shoulder-muscle", name: "Shoulder muscle", doctorName: "deltoid", fact: "It lifts your arm up high.", color: BRICK },
  { id: "chest-muscle", name: "Chest muscle", doctorName: "pectoral", fact: "It helps you push things and give hugs.", color: RED },
  { id: "biceps", name: "Biceps", fact: "This muscle bends your arm. Make a strong arm and feel it!", color: ROSE },
  { id: "triceps", name: "Triceps", fact: "It makes your arm straight again.", color: RED, from: "back" },
  { id: "forearm-muscles", name: "Forearm muscles", fact: "They pull on your fingers like strings on a puppet.", color: "#D95C50" },
  { id: "hand-muscles", name: "Hand muscles", fact: "These little muscles help you hold a pencil.", color: ROSE },
  { id: "tummy-muscles", name: "Tummy muscles", doctorName: "abdominals", fact: "They help you sit up in bed.", color: ROSE },
  { id: "side-tummy-muscles", name: "Side muscles", doctorName: "obliques", fact: "They help you twist and bend sideways.", color: BRICK, from: "side" },
  { id: "upper-back-muscle", name: "Upper back muscle", doctorName: "trapezius", fact: "It lifts your shoulders when you shrug.", color: ROSE, from: "back" },
  { id: "wide-back-muscle", name: "Wide back muscle", doctorName: "latissimus dorsi", fact: "It helps you climb and swing.", color: RED, from: "back" },
  { id: "bottom-muscle", name: "Bottom muscle", doctorName: "gluteus maximus", fact: "It's the biggest muscle in your whole body!", color: BRICK, from: "back" },
  { id: "thigh-muscles", name: "Front thigh muscles", doctorName: "quadriceps", fact: "They kick a ball and help you climb stairs.", color: RED },
  { id: "inner-thigh-muscles", name: "Inner thigh muscles", doctorName: "adductors", fact: "They squeeze your legs together.", color: "#F2917F" },
  { id: "hamstrings", name: "Back thigh muscles", doctorName: "hamstrings", fact: "They bend your knees when you run.", color: ROSE, from: "back" },
  { id: "calf-muscle", name: "Calf muscle", fact: "It pushes you up when you jump.", color: RED, from: "back" },
  { id: "shin-muscle", name: "Shin muscles", fact: "They lift your toes so you don't trip.", color: BRICK },
  { id: "foot-muscles", name: "Foot muscles", fact: "They help you wiggle your toes and balance.", color: ROSE },
];

const BONES: readonly BodyPart[] = [
  { id: "skull", name: "Skull", fact: "Your skull is a hard helmet that protects your brain." },
  { id: "jaw", name: "Jaw bone", doctorName: "mandible", fact: "It moves up and down when you talk and chew." },
  { id: "teeth", name: "Teeth", fact: "Children have 20 baby teeth. Grown-ups have up to 32." },
  { id: "neck-bones", name: "Neck bones", fact: "You have 7 neck bones. A tall giraffe has 7 too!", from: "side" },
  { id: "collarbone", name: "Collarbone", doctorName: "clavicle", fact: "You can feel it at the top of your chest." },
  { id: "shoulder-blade", name: "Shoulder blade", doctorName: "scapula", fact: "It looks like a little wing on your back.", from: "back" },
  { id: "breastbone", name: "Breastbone", doctorName: "sternum", fact: "It sits in the middle of your chest and holds your ribs." },
  { id: "ribs", name: "Ribs", fact: "24 ribs make a cage that protects your heart and lungs." },
  { id: "backbone", name: "Backbone", doctorName: "spine", fact: "It's a tower of little bones, so you can bend and twist.", from: "back" },
  { id: "tailbone", name: "Lower backbone", doctorName: "sacrum", fact: "These bones join together into one as you grow up.", from: "back" },
  { id: "hip-bone", name: "Hip bone", doctorName: "pelvis", fact: "Your legs join your body here." },
  { id: "humerus", name: "Upper arm bone", doctorName: "humerus", fact: "It goes from your shoulder to your elbow." },
  { id: "radius", name: "Forearm bone on the thumb side", doctorName: "radius", fact: "It rolls over its neighbour when you turn your hand." },
  { id: "ulna", name: "Forearm bone on the little finger side", doctorName: "ulna", fact: "Its top end is the pointy part of your elbow." },
  { id: "wrist-bones", name: "Wrist bones", doctorName: "carpals", fact: "Each wrist has 8 little bones, like pebbles." },
  { id: "hand-bones", name: "Palm bones", doctorName: "metacarpals", fact: "There are 5 long bones inside each palm." },
  { id: "finger-bones", name: "Finger bones", doctorName: "phalanges", fact: "Each finger has 3 bones, but your thumb has only 2." },
  { id: "femur", name: "Thigh bone", doctorName: "femur", fact: "It's the longest and strongest bone in your body!" },
  { id: "kneecap", name: "Kneecap", doctorName: "patella", fact: "It's a little shield for your knee." },
  { id: "tibia", name: "Shin bone", doctorName: "tibia", fact: "It's the big bone at the front of your lower leg." },
  { id: "fibula", name: "Calf bone", doctorName: "fibula", fact: "It's the thin bone next to your shin bone." },
  { id: "ankle-bones", name: "Ankle bones", doctorName: "tarsals", fact: "They help your foot move up, down and around." },
  { id: "heel-bone", name: "Heel bone", doctorName: "calcaneus", fact: "It's the biggest bone in your foot.", from: "back" },
  { id: "foot-bones", name: "Foot bones", doctorName: "metatarsals", fact: "These 5 long bones make the arch of your foot." },
  { id: "toe-bones", name: "Toe bones", doctorName: "phalanges", fact: "Your big toe has 2 bones, and the others have 3." },
];

const INSIDE: readonly BodyPart[] = [
  { id: "brain", name: "Brain", fact: "Your brain is the boss! It helps you think, feel, move and dream.", color: "#F59BB0" },
  { id: "cerebellum", name: "Little brain", doctorName: "cerebellum", fact: "It helps you balance, like when you ride a bike.", color: "#C77DD6", from: "back" },
  { id: "brain-stem", name: "Brain stem", fact: "It keeps you breathing, even when you're asleep.", color: "#8E7BE0", from: "side", tricky: true },
  { id: "eyeballs", name: "Eyeballs", fact: "Your eyes are round like little balls, and you see with them.", color: "#F4F6FB" },
  { id: "tongue", name: "Tongue", fact: "It tastes your food and helps you talk.", color: "#F0718A" },
  { id: "voice-box", name: "Voice box", doctorName: "larynx", fact: "It makes your voice. Hum and feel your throat buzz!", color: "#F2B950" },
  { id: "windpipe", name: "Windpipe", doctorName: "trachea", fact: "Air goes down this tube to your lungs.", color: "#7CC9E8" },
  { id: "food-pipe", name: "Food pipe", doctorName: "esophagus", fact: "It squeezes your food down to your stomach.", color: "#E59A5C", from: "back", tricky: true },
  { id: "lungs", name: "Lungs", fact: "Your lungs fill up with air like two balloons.", color: "#F7A8A8" },
  { id: "heart", name: "Heart", fact: "Your heart pumps blood all day and all night. Lub-dub!", color: "#E0303F" },
  { id: "blood-vessels", name: "Big blood tubes", doctorName: "aorta and vena cava", fact: "They carry blood to and from your heart.", color: "#B3263A", tricky: true },
  { id: "diaphragm", name: "Breathing muscle", doctorName: "diaphragm", fact: "It pulls down to fill your lungs with air. Hiccups start here!", color: "#D98A7B", tricky: true },
  { id: "liver", name: "Liver", fact: "It cleans your blood and does hundreds of other jobs.", color: "#A3503C" },
  { id: "stomach", name: "Stomach", fact: "It squishes and mixes your food into soup.", color: "#F0A04B" },
  { id: "gallbladder", name: "Gallbladder", fact: "This little green bag helps you digest fatty food.", color: "#5DAE4B", tricky: true },
  { id: "spleen", name: "Spleen", fact: "It helps your body fight germs.", color: "#8E4A9E", from: "back", tricky: true },
  { id: "pancreas", name: "Pancreas", fact: "It makes juices that help you use sugar and food.", color: "#F4C542", from: "back", tricky: true },
  { id: "small-intestine", name: "Small intestine", fact: "It's a long curly tube that takes the goodness out of your food.", color: "#F2A0A8" },
  { id: "large-intestine", name: "Large intestine", fact: "It takes water out of leftover food and makes poo!", color: "#C9785F" },
  { id: "appendix", name: "Appendix", fact: "It's a tiny tube, about as long as your finger.", color: "#E86F4A", tricky: true },
  { id: "kidneys", name: "Kidneys", fact: "Your two kidneys clean your blood and make pee.", color: "#B5424E", from: "back" },
  { id: "ureters", name: "Pee tubes", doctorName: "ureters", fact: "They carry pee from your kidneys to your bladder.", color: "#E8B04A", from: "back", tricky: true },
  { id: "bladder", name: "Bladder", fact: "It's a stretchy bag that holds your pee.", color: "#F2D04F" },
];

export const BODY_PARTS: Readonly<Record<BodyLayer, readonly BodyPart[]>> = {
  outside: OUTSIDE,
  muscles: MUSCLES,
  bones: BONES,
  inside: INSIDE,
};

export const BODY_LAYERS = ["outside", "muscles", "bones", "inside"] as const satisfies readonly BodyLayer[];

export function getBodyPart(layer: BodyLayer, id: string): BodyPart | undefined {
  return BODY_PARTS[layer].find((part) => part.id === id);
}

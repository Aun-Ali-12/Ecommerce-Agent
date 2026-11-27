import { getCatalog } from "./catalog.js";
import { Item } from "./catalog.js";
//Search elements:
type SearchParams = {
  category?: string;
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  colors?: string[];
  onlyInStock?: boolean;
};

//function only returns boolean, searches size in product
//"label" is size of article & "wanted" is size which user wants
function sizeMatches(label: string | null, wanted: string): boolean {
  //if label doesn't exist
  if (!label) return false;
  //.toLowerCase for clothing sizes (S, M, L)
  const parts = label.split("|").map((s) => s.trim().toLowerCase());
  //checking if customer size in available sizes (getting store in parts)
  return parts.includes(wanted.trim().toLowerCase());
}

export async function searchProducts(
  params: SearchParams,
  limit = 5,
): Promise<Item[]> {
  //destructuring from type SearchParams
  const {
    category,
    keyword,
    minPrice,
    maxPrice,
    size,
    colors,
    onlyInStock = true,
  } = params;

  //after function call, we use it to match product and reassign if product filter matches
  let matches = await getCatalog();

  console.log(matches);

  //for category check
  if (category) {
    // categories: [ 'casual khussa', 'fancy khussa', 'khussa', 'loafers' ],
    //user asked cat:
    const c = category.toLowerCase();
    //checks in collection cat that if user's cat input exists/matches
    matches = matches.filter((i) =>
      i.categories.some((x) => x.toLowerCase().includes(c)),
    );
  }

  //for category check
  if (keyword) {
    //user's article name
    const k = keyword.toLowerCase();

    //filters out user's article from remaining collection (remaining collection is in matches)
    matches = matches.filter((i) => i.title.toLowerCase().includes(k));
  }

  //for min Price:
  if (minPrice !== undefined) {
    matches = matches.filter((i) => i.price >= minPrice);
  }

  //for max price
  if (maxPrice !== undefined) {
    matches = matches.filter((i) => i.price <= maxPrice);
  }

  //for color
  if (colors && colors.length > 0) {
    //user's wanted/asked color
    const userWantedColor = colors.map((c) => c.toLowerCase());

    matches = matches.filter((i) => {
      //color options we have in remaining catalog(matches variable)
      const optionColors = i.sizes.map((c) => c.color ?? "").join(" ");

      //text is every color with its title as well and then to lower case
      const text = `${optionColors} ${i.title}`.toLowerCase();

      //checks if text includes color asked by the user
      return userWantedColor.some((w) => text.includes(w));
    });
    console.log(
      `[search] colors ${userWantedColor.join(", ")} ke baad: ${matches.length} ${matches.map((i) => i.title)}`,
    );
  }

  //size check
  if (size) {
    //filter on remaining catalog, and then some map on sizes
    matches = matches.filter((i) =>
      i.sizes.some(
        //sizeMatches func, receives remaining catalog sizes and user asked size
        //Sec condition, if product is available
        //use of onlyInStock is, to flag it as true if there is not validation for availability of that particular size
        (s) => sizeMatches(s.size, size) && (!onlyInStock || s.available),
      ),
    );
  } else if (onlyInStock) {
    matches = matches.filter((i) => i.available);
  }

  return matches.slice(0, limit);
}

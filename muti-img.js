export const createProduct=async(req,res)=>{

    try{
const {name,description,price,discount,inStock,status,categories}=req.body;

if(!name || !description || !price  ){

  return res.status(400).json({
    success:false,
    message:'All the  fields are required'
  })
}

//

//generate slug from name auto

const slug=slugify(name,{lower:true,strict:true});

//handle multiple photos upload

let photoUrls=[];

if(req.files && req.files.length>0){
  for(const file of req.files){
    const result=await uploadToCloudinary(file.buffer,'product_photo');
    photoUrls.push(result.secure_url)
  }

}

//handle categories

const categoryArray = Array.isArray(categories) ?
categories.map(category=>category.trim()).filter(Boolean)
:categories?categories.split(/[\s,;]+/).map((category)=>category.trim()).filter(Boolean)

:[];

//create new product

const product = new Product({ 
  name,
  slug,
  photos:photoUrls,
  description,
  price,
  discount:discount || 0,
  inStock:inStock || 0,
  status:status || "active",
  categories:categoryArray,


 });
await product.save();

return res.status(201).json({
  success:true,
  message:'Product created successfully',
  product
})






    }catch(error){
      console.log(error);

        return res.status(500).json({
            success:false,
            message:'Internal server error'
        })
    }
}



export const updateProductBySlug=async(req,res)=>{

  try{

    const { name,description,price,discount,inStock,status,categories}=req.body;

    const {slug}=req.params;
    console.log("Slug from request:", slug);

    const product=await Product.findOne({slug});

    if(!product){
      return res.status(404).json({
        success:false,
        message:'Product not found'
      })
      }


      //update fields

      if(name){

        product.name=name;
        //update slug
        product.slug=slugify(name,{lower:true,strict:true})
      }

      if(description){
        product.description=description
      }

      if(price !==undefined){
        product.price=price
      }

      if(discount !==undefined) product.discount=discount;
      if(discount !==inStock) product.inStock=inStock;
      if(status) product.status=status;

      //update categories

      if(categories){
        const categoryArray=Array.isArray(categories) ?
        categories.map((category)=>category.trim()).filter(Boolean):
        categories.split(/[\s , ;]+/).map((category)=>category.trim()).filter(Boolean)

        product.categories=categoryArray;
        
      }

      //update photo

      if(req.files && req.files>0){
        let photoUrls=[];
        for(const file of req.files){
          const result=await uploadToCloudinary(file.path,"product_photo");
          photoUrls.push(result.secure_url)
        }
        product.photos=photoUrls
      }

      await product.save();

      return res.status(200).json({
        success:true,
        message:'Product updated successfully',
        product
      })
    

  }catch(error){
    console.log(error);

    return res.status(500).json({
      success:false,
      message:'Internal server error'
    })
      
    }
  }


router.post('/create-product',authenticate,admin,upload.array('photos',5),
createProduct)

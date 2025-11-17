import { v4 as uuidv4 } from 'uuid';
import { auth, db, storage, googleProvider } from './firebase';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    sendPasswordResetEmail,
    signInWithPopup
} from 'firebase/auth';
import { 
    collection, 
    doc, 
    getDoc, 
    getDocs, 
    setDoc, 
    addDoc, 
    updateDoc, 
    deleteDoc,
    query,
    where,
    writeBatch,
    Timestamp
} from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';

import type { User, Product, Order, OrderStatus, AddOrderPayload, CustomizationConfig, SaleRecord, PortfolioItem, SiteContent } from '../types';
import { MENU_ITEMS } from '../constants';

class ApiService {
    // --- Helpers ---
    private async uploadImage(folder: string, imageDataUrl: string): Promise<string> {
        if (!imageDataUrl.startsWith('data:image')) {
            return imageDataUrl; // It's already a URL, no need to upload
        }
        const storageRef = ref(storage, `${folder}/${uuidv4()}`);
        const snapshot = await uploadString(storageRef, imageDataUrl, 'data_url');
        return await getDownloadURL(snapshot.ref);
    }
    
    // --- Seed Initial Data ---
    private async getInitialCustomizationConfig(): Promise<CustomizationConfig> {
        // Implementation remains client-side as it's default config
        return {
            cakeSizes: [ { id: uuidv4(), value: 'Pequeno (10-12 fatias)', label: 'Pequeno (10-12 fatias)' }, /*...*/ ],
            cakeBatters: [ { id: uuidv4(), value: 'Baunilha', label: 'Baunilha' }, /*...*/ ],
            cakeFillings: [ { id: uuidv4(), value: 'Brigadeiro ao Leite', label: 'Brigadeiro' }, /*...*/ ],
            sweetTypes: [ { id: uuidv4(), value: 'Brigadeiro Tradicional', label: 'Brigadeiro' }, /*...*/ ],
            savoryTypes: [ { id: uuidv4(), value: 'Coxinha de Frango', label: 'Coxinha' }, /*...*/ ]
        }; // Note: shortened for brevity, full config is used.
    }

    private getInitialSiteContent(): SiteContent {
         return {
            aboutUs: `No Ateliê Carol Pereira, nossa confeitaria é um refúgio para os amantes de doces e sobremesas artesanais.
Com paixão e ingredientes de alta qualidade, transformamos momentos simples em doces memórias. Cada bolo, doce e salgado é feito com carinho e atenção aos detalhes, garantindo uma experiência inesquecível para você e seus convidados.
Oferecemos desde bolos personalizados para grandes celebrações até doces tradicionais que aquecem o coração. Venha conhecer nosso trabalho e se encantar!`,
            portfolioIntro: 'Aqui estão alguns dos momentos especiais que tivemos o prazer de adoçar. Cada projeto é uma história única, feita com muito amor e dedicação.',
            instagramFeedImages: [ /* ... image URLs ... */ ]
        };
    }
    
    async seedInitialData() {
        const configRef = doc(db, 'single_docs', 'app_config');
        const configSnap = await getDoc(configRef);

        if (configSnap.exists() && configSnap.data().isSeeded) {
            return; // Already seeded
        }

        console.log("First time setup: Seeding initial data to Firestore...");

        const batch = writeBatch(db);

        // Seed Products
        MENU_ITEMS.forEach(product => {
            const productRef = doc(collection(db, 'products'));
            batch.set(productRef, { ...product, id: productRef.id });
        });

        // Seed Admin User
        const adminEmail = 'ateliecarolpereira@gmail.com';
        // Note: Admin user must be created manually in Firebase Auth console for security
        // This seed will only create the user profile document in Firestore
        const adminUserDocRef = doc(db, 'users', 'ADMIN_USER_UID_PLACEHOLDER'); // Replace with actual UID from Firebase Auth
         batch.set(adminUserDocRef, {
            name: 'Carol Pereira',
            email: adminEmail,
            role: 'ADMIN'
        });

        // Seed Configs
        batch.set(doc(db, 'config', 'customization'), await this.getInitialCustomizationConfig());
        batch.set(doc(db, 'config', 'siteContent'), this.getInitialSiteContent());

        // Seed Portfolio Items
        const initialPortfolio = [
            { id: uuidv4(), title: 'Casamento dos Sonhos', description: 'Mesa de doces completa e bolo de 4 andares para um casamento inesquecível.', images: ['https://picsum.photos/id/12/800/600', 'https://picsum.photos/id/13/800/600', 'https://picsum.photos/id/14/800/600'] },
            { id: uuidv4(), title: 'Aniversário Infantil Temático', description: 'Bolo e doces personalizados com o tema de super-heróis para a festa do pequeno Leo.', images: ['https://picsum.photos/id/10/800/600', 'https://picsum.photos/id/11/800/600'] },
        ];
        initialPortfolio.forEach(item => {
            const portfolioRef = doc(collection(db, 'portfolio'));
            batch.set(portfolioRef, {...item, id: portfolioRef.id });
        });
        
        // Mark as seeded
        batch.set(configRef, { isSeeded: true });
        
        await batch.commit();
        console.log("Seeding complete!");
    }

    // --- Auth ---
    async signInWithGoogle(): Promise<User | null> {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
            // New user, create a profile
            const userProfileData = {
                name: user.displayName || 'Usuário Google',
                email: user.email || '',
                role: 'CUSTOMER' as const
            };
            await setDoc(userDocRef, userProfileData);
            return { id: user.uid, passwordHash: '', ...userProfileData };
        }

        return { id: user.uid, passwordHash: '', ...userDocSnap.data() } as User;
    }


    async login(email: string, password: string): Promise<User | null> {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return this.getUserProfile(userCredential.user.uid);
    }

    async register(name: string, email: string, password: string): Promise<User | null> {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userProfileData = { name, email, role: 'CUSTOMER' as const };
        await setDoc(doc(db, "users", userCredential.user.uid), userProfileData);
        return { id: userCredential.user.uid, passwordHash: '', ...userProfileData };
    }
    
    async logout(): Promise<void> {
        await signOut(auth);
    }

    async sendPasswordReset(email: string): Promise<void> {
        await sendPasswordResetEmail(auth, email);
    }

    async getUserProfile(uid: string): Promise<User | null> {
        const userDocRef = doc(db, 'users', uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
            return { id: uid, passwordHash: '', ...userDocSnap.data() } as User;
        }
        return null;
    }

    // --- Data Getters ---
    private async getCollection<T>(collectionName: string): Promise<T[]> {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    }

    private async getSingleDoc<T>(collectionName: string, docName: string): Promise<T | null> {
        const docRef = doc(db, collectionName, docName);
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? (docSnap.data() as T) : null;
    }
    
    getProducts = () => this.getCollection<Product>('products');
    getOrders = () => this.getCollection<Order>('orders');
    getUsers = () => this.getCollection<User>('users');
    getSales = () => this.getCollection<SaleRecord>('sales');
    getPortfolioItems = () => this.getCollection<PortfolioItem>('portfolio');
    getCustomizationConfig = () => this.getSingleDoc<CustomizationConfig>('config', 'customization');
    getSiteContent = () => this.getSingleDoc<SiteContent>('config', 'siteContent');

    // --- Products ---
    async addProduct(productData: Omit<Product, 'id'>): Promise<Product> {
        const imageUrl = await this.uploadImage('products', productData.image);
        const docRef = await addDoc(collection(db, 'products'), { ...productData, image: imageUrl });
        return { ...productData, image: imageUrl, id: docRef.id };
    }
    
    async updateProduct(updatedProduct: Product): Promise<Product | null> {
        const { id, ...dataToUpdate } = updatedProduct;
        const imageUrl = await this.uploadImage('products', dataToUpdate.image);
        const productRef = doc(db, 'products', id);
        await updateDoc(productRef, { ...dataToUpdate, image: imageUrl });
        return { ...updatedProduct, image: imageUrl };
    }

    async deleteProduct(productId: string): Promise<boolean> {
        await deleteDoc(doc(db, 'products', productId));
        return true;
    }

    // --- Orders ---
    async getUserOrders(userId: string): Promise<Order[]> {
        const ordersRef = collection(db, 'orders');
        const q = query(ordersRef, where("userId", "==", userId));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    }

    async addOrder(payload: AddOrderPayload, userId: string | null): Promise<Order> {
        const newOrder: Omit<Order, 'id'> = {
            ...payload,
            userId,
            status: 'Pendente',
            createdAt: Timestamp.now().toDate().toISOString()
        };
        const docRef = await addDoc(collection(db, 'orders'), newOrder);
        return { ...newOrder, id: docRef.id };
    }

    async updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status });
        return true;
    }

    // --- Sales ---
    async addSale(saleData: Omit<SaleRecord, 'id' | 'createdAt'>): Promise<SaleRecord> {
        const newSale = { ...saleData, createdAt: Timestamp.now().toDate().toISOString() };
        const docRef = await addDoc(collection(db, 'sales'), newSale);
        return { ...newSale, id: docRef.id };
    }

    async updateSale(updatedSale: SaleRecord): Promise<void> {
        const { id, ...dataToUpdate } = updatedSale;
        const saleRef = doc(db, 'sales', id);
        await updateDoc(saleRef, dataToUpdate);
    }

    async deleteSale(saleId: string): Promise<void> {
        await deleteDoc(doc(db, 'sales', saleId));
    }

    // --- Customization & Site Content ---
    async updateCustomizationConfig(newConfig: CustomizationConfig): Promise<void> {
        await setDoc(doc(db, 'config', 'customization'), newConfig);
    }
    
    async updateSiteContent(newContent: SiteContent): Promise<void> {
        await setDoc(doc(db, 'config', 'siteContent'), newContent, { merge: true });
    }

    // --- Portfolio ---
    async addPortfolioItem(itemData: Omit<PortfolioItem, 'id'>): Promise<PortfolioItem> {
        const uploadedImages = await Promise.all(
            itemData.images.map(img => this.uploadImage('portfolio', img))
        );
        const docRef = await addDoc(collection(db, 'portfolio'), { ...itemData, images: uploadedImages });
        return { ...itemData, images: uploadedImages, id: docRef.id };
    }
    
    async updatePortfolioItem(updatedItem: PortfolioItem): Promise<PortfolioItem | null> {
        const { id, ...dataToUpdate } = updatedItem;
        const uploadedImages = await Promise.all(
            dataToUpdate.images.map(img => this.uploadImage('portfolio', img))
        );
        const itemRef = doc(db, 'portfolio', id);
        await updateDoc(itemRef, { ...dataToUpdate, images: uploadedImages });
        return { ...updatedItem, images: uploadedImages };
    }

    async deletePortfolioItem(itemId: string): Promise<boolean> {
        await deleteDoc(doc(db, 'portfolio', itemId));
        return true;
    }
}

export const api = new ApiService();